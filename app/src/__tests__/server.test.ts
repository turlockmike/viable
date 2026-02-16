import { describe, it, expect, beforeEach, afterEach } from "vitest";
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createServer } from "../server.js";
import type { AppConfig } from "../config.js";

/**
 * Make an HTTP request to the server and return the response.
 */
function makeRequest(
  port: number,
  path: string,
  method = "GET"
): Promise<{ statusCode: number; headers: http.IncomingHttpHeaders; body: string }> {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: "localhost",
        port,
        path,
        method,
      },
      (res) => {
        let body = "";
        res.on("data", (chunk) => {
          body += chunk;
        });
        res.on("end", () => {
          resolve({
            statusCode: res.statusCode || 0,
            headers: res.headers,
            body,
          });
        });
      }
    );
    req.on("error", reject);
    req.end();
  });
}

describe("createServer", () => {
  let tmpDir: string;
  let server: http.Server;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "server-test-"));
  });

  afterEach(() => {
    if (server && server.listening) {
      server.close();
    }
    if (tmpDir) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("should create a server instance without calling listen", () => {
    const config: AppConfig = {
      appName: "Test App",
      appPort: 3000,
      vsmTasksDir: tmpDir,
      vsmInboxDir: tmpDir,
      logLevel: "error",
    };

    server = createServer(config);
    expect(server).toBeDefined();
    expect(server.listening).toBe(false);
  });

  it("should respond to GET /api/health with status and timestamp", async () => {
    const config: AppConfig = {
      appName: "Test App",
      appPort: 0,
      vsmTasksDir: tmpDir,
      vsmInboxDir: tmpDir,
      logLevel: "error",
    };

    server = createServer(config);
    await new Promise<void>((resolve) => {
      server.listen(0, resolve);
    });

    const port = (server.address() as { port: number }).port;
    const response = await makeRequest(port, "/api/health");

    expect(response.statusCode).toBe(200);
    expect(response.headers["content-type"]).toBe("application/json");
    expect(response.headers["access-control-allow-origin"]).toBe("*");

    const data = JSON.parse(response.body);
    expect(data.status).toBe("ok");
    expect(data.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it("should respond to GET / with dashboard HTML", async () => {
    const config: AppConfig = {
      appName: "My Dashboard",
      appPort: 0,
      vsmTasksDir: tmpDir,
      vsmInboxDir: tmpDir,
      logLevel: "error",
    };

    server = createServer(config);
    await new Promise<void>((resolve) => {
      server.listen(0, resolve);
    });

    const port = (server.address() as { port: number }).port;
    const response = await makeRequest(port, "/");

    expect(response.statusCode).toBe(200);
    expect(response.headers["content-type"]).toBe("text/html");
    expect(response.headers["access-control-allow-origin"]).toBe("*");
    expect(response.body).toContain("Viable System Dashboard");
    expect(response.body).toContain("<script>");
    expect(response.body).toContain("/api/tasks");
  });

  it("should return 404 for unknown routes", async () => {
    const config: AppConfig = {
      appName: "Test App",
      appPort: 0,
      vsmTasksDir: tmpDir,
      vsmInboxDir: tmpDir,
      logLevel: "error",
    };

    server = createServer(config);
    await new Promise<void>((resolve) => {
      server.listen(0, resolve);
    });

    const port = (server.address() as { port: number }).port;
    const response = await makeRequest(port, "/unknown/route");

    expect(response.statusCode).toBe(404);
    expect(response.headers["content-type"]).toBe("application/json");
    expect(response.headers["access-control-allow-origin"]).toBe("*");

    const data = JSON.parse(response.body);
    expect(data.error).toBe("Not found");
  });

  it("should return 405 for non-GET requests", async () => {
    const config: AppConfig = {
      appName: "Test App",
      appPort: 0,
      vsmTasksDir: tmpDir,
      vsmInboxDir: tmpDir,
      logLevel: "error",
    };

    server = createServer(config);
    await new Promise<void>((resolve) => {
      server.listen(0, resolve);
    });

    const port = (server.address() as { port: number }).port;
    const response = await makeRequest(port, "/api/health", "POST");

    expect(response.statusCode).toBe(405);
    expect(response.headers["content-type"]).toBe("application/json");
    expect(response.headers["access-control-allow-origin"]).toBe("*");

    const data = JSON.parse(response.body);
    expect(data.error).toBe("Method not allowed");
  });

  it("should return empty array for GET /api/tasks when no task files exist", async () => {
    const config: AppConfig = {
      appName: "Test App",
      appPort: 0,
      vsmTasksDir: tmpDir,
      vsmInboxDir: tmpDir,
      logLevel: "error",
    };

    server = createServer(config);
    await new Promise<void>((resolve) => {
      server.listen(0, resolve);
    });

    const port = (server.address() as { port: number }).port;
    const response = await makeRequest(port, "/api/tasks");

    expect(response.statusCode).toBe(200);
    expect(response.headers["content-type"]).toBe("application/json");
    expect(response.headers["access-control-allow-origin"]).toBe("*");

    const data = JSON.parse(response.body);
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBe(0);
  });

  it("should parse and return tasks from task files", async () => {
    const task1 = `---
id: "0001"
title: "Test Task 1"
status: pending
assigned: carmack
priority: high
created_by: grove
---

## Description
This is a test task.
`;

    const task2 = `---
id: "0002"
title: "Test Task 2"
status: done
assigned: feynman
priority: low
created_by: dijkstra
---

## Description
Another test task.
`;

    fs.writeFileSync(path.join(tmpDir, "0001-test.md"), task1);
    fs.writeFileSync(path.join(tmpDir, "0002-test.md"), task2);

    const config: AppConfig = {
      appName: "Test App",
      appPort: 0,
      vsmTasksDir: tmpDir,
      vsmInboxDir: tmpDir,
      logLevel: "error",
    };

    server = createServer(config);
    await new Promise<void>((resolve) => {
      server.listen(0, resolve);
    });

    const port = (server.address() as { port: number }).port;
    const response = await makeRequest(port, "/api/tasks");

    expect(response.statusCode).toBe(200);
    const data = JSON.parse(response.body);
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBe(2);

    const ids = data.map((t: { id: string }) => t.id).sort();
    expect(ids).toEqual(["0001", "0002"]);
  });

  it("should silently skip unparseable task files", async () => {
    const validTask = `---
id: "0001"
title: "Valid Task"
status: pending
assigned: carmack
priority: high
created_by: grove
---

## Description
Valid task.
`;

    const invalidTask = `Not a valid task file`;

    fs.writeFileSync(path.join(tmpDir, "0001-valid.md"), validTask);
    fs.writeFileSync(path.join(tmpDir, "0002-invalid.md"), invalidTask);

    const config: AppConfig = {
      appName: "Test App",
      appPort: 0,
      vsmTasksDir: tmpDir,
      vsmInboxDir: tmpDir,
      logLevel: "error",
    };

    server = createServer(config);
    await new Promise<void>((resolve) => {
      server.listen(0, resolve);
    });

    const port = (server.address() as { port: number }).port;
    const response = await makeRequest(port, "/api/tasks");

    expect(response.statusCode).toBe(200);
    const data = JSON.parse(response.body);
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBe(1);
    expect(data[0].id).toBe("0001");
  });

  it("should compute metrics correctly for GET /api/metrics", async () => {
    const tasks = [
      { id: "0001", status: "pending" },
      { id: "0002", status: "pending" },
      { id: "0003", status: "in_progress" },
      { id: "0004", status: "done" },
      { id: "0005", status: "done" },
      { id: "0006", status: "done" },
      { id: "0007", status: "failed" },
    ];

    for (const t of tasks) {
      const content = `---
id: "${t.id}"
title: "Task ${t.id}"
status: ${t.status}
assigned: carmack
priority: medium
created_by: grove
---

## Description
Test task.
`;
      fs.writeFileSync(path.join(tmpDir, `${t.id}-task.md`), content);
    }

    const config: AppConfig = {
      appName: "Test App",
      appPort: 0,
      vsmTasksDir: tmpDir,
      vsmInboxDir: tmpDir,
      logLevel: "error",
    };

    server = createServer(config);
    await new Promise<void>((resolve) => {
      server.listen(0, resolve);
    });

    const port = (server.address() as { port: number }).port;
    const response = await makeRequest(port, "/api/metrics");

    expect(response.statusCode).toBe(200);
    expect(response.headers["content-type"]).toBe("application/json");
    expect(response.headers["access-control-allow-origin"]).toBe("*");

    const data = JSON.parse(response.body);
    expect(data.pending).toBe(2);
    expect(data.inProgress).toBe(1);
    expect(data.done).toBe(3);
    expect(data.failed).toBe(1);
    expect(data.total).toBe(7);
    expect(data.completionPct).toBeCloseTo((3 / 7) * 100, 2);
    expect(data.reworkPct).toBeCloseTo((1 / 7) * 100, 2);
  });

  it("should handle zero tasks in metrics (division by zero)", async () => {
    const config: AppConfig = {
      appName: "Test App",
      appPort: 0,
      vsmTasksDir: tmpDir,
      vsmInboxDir: tmpDir,
      logLevel: "error",
    };

    server = createServer(config);
    await new Promise<void>((resolve) => {
      server.listen(0, resolve);
    });

    const port = (server.address() as { port: number }).port;
    const response = await makeRequest(port, "/api/metrics");

    expect(response.statusCode).toBe(200);
    const data = JSON.parse(response.body);
    expect(data.total).toBe(0);
    expect(data.completionPct).toBe(0);
    expect(data.reworkPct).toBe(0);
  });

  it("should handle missing tasks directory gracefully", async () => {
    const nonExistentDir = path.join(tmpDir, "does-not-exist");

    const config: AppConfig = {
      appName: "Test App",
      appPort: 0,
      vsmTasksDir: nonExistentDir,
      vsmInboxDir: tmpDir,
      logLevel: "error",
    };

    server = createServer(config);
    await new Promise<void>((resolve) => {
      server.listen(0, resolve);
    });

    const port = (server.address() as { port: number }).port;
    const response = await makeRequest(port, "/api/tasks");

    expect(response.statusCode).toBe(200);
    const data = JSON.parse(response.body);
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBe(0);
  });

  it("should only process .md files in tasks directory", async () => {
    const validTask = `---
id: "0001"
title: "Valid Task"
status: pending
assigned: carmack
priority: high
created_by: grove
---

## Description
Valid task.
`;

    fs.writeFileSync(path.join(tmpDir, "0001-task.md"), validTask);
    fs.writeFileSync(path.join(tmpDir, "readme.txt"), "Not a markdown file");
    fs.writeFileSync(path.join(tmpDir, "notes.json"), "{}");

    const config: AppConfig = {
      appName: "Test App",
      appPort: 0,
      vsmTasksDir: tmpDir,
      vsmInboxDir: tmpDir,
      logLevel: "error",
    };

    server = createServer(config);
    await new Promise<void>((resolve) => {
      server.listen(0, resolve);
    });

    const port = (server.address() as { port: number }).port;
    const response = await makeRequest(port, "/api/tasks");

    expect(response.statusCode).toBe(200);
    const data = JSON.parse(response.body);
    expect(data.length).toBe(1);
    expect(data[0].id).toBe("0001");
  });

  it("should use getConfig() when no config is provided", async () => {
    // Save original env
    const originalEnv = process.env;

    try {
      // Set up test environment
      process.env = { ...originalEnv };
      process.env.VSM_TASKS_DIR = tmpDir;
      process.env.APP_PORT = "0";
      process.env.LOG_LEVEL = "error";

      server = createServer();
      await new Promise<void>((resolve) => {
        server.listen(0, resolve);
      });

      const port = (server.address() as { port: number }).port;
      const response = await makeRequest(port, "/api/health");

      expect(response.statusCode).toBe(200);
      const data = JSON.parse(response.body);
      expect(data.status).toBe("ok");
    } finally {
      // Restore original env
      process.env = originalEnv;
    }
  });
});
