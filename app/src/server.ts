/**
 * HTTP Server for Developer Dashboard
 *
 * Provides a JSON API for the VSM task system.
 */

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getConfig, type AppConfig } from "./config.js";
import { parseTaskFrontmatter, type Task, type TaskMetrics } from "./task.js";
import { createLogger } from "./logger.js";

const logger = createLogger("server");

/**
 * Read all task files from the configured tasks directory and parse them.
 * Silently skips files that fail to parse.
 */
function loadTasks(tasksDir: string): Task[] {
  const tasks: Task[] = [];

  let files: string[];
  try {
    files = fs.readdirSync(tasksDir);
  } catch (err) {
    logger.warn("Failed to read tasks directory", { tasksDir, error: err });
    return tasks;
  }

  for (const file of files) {
    if (!file.endsWith(".md")) {
      continue;
    }

    const filePath = path.join(tasksDir, file);
    try {
      const content = fs.readFileSync(filePath, "utf-8");
      const task = parseTaskFrontmatter(content);
      tasks.push(task);
    } catch (err) {
      logger.debug("Skipping unparseable task file", { file, error: err });
    }
  }

  return tasks;
}

/**
 * Compute aggregate metrics from an array of tasks.
 * Handles division by zero (0 tasks = 0%).
 */
function computeMetrics(tasks: Task[]): TaskMetrics {
  const pending = tasks.filter((t) => t.status === "pending").length;
  const inProgress = tasks.filter((t) => t.status === "in_progress").length;
  const done = tasks.filter((t) => t.status === "done").length;
  const failed = tasks.filter((t) => t.status === "failed").length;
  const total = tasks.length;

  const completionPct = total > 0 ? (done / total) * 100 : 0;
  const reworkPct = total > 0 ? (failed / total) * 100 : 0;

  return {
    pending,
    inProgress,
    done,
    failed,
    total,
    completionPct,
    reworkPct,
  };
}

/**
 * Send a JSON response with CORS headers.
 */
function sendJSON(res: http.ServerResponse, statusCode: number, data: unknown): void {
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
  });
  res.end(JSON.stringify(data));
}

/**
 * Send an HTML response with CORS headers.
 */
function sendHTML(res: http.ServerResponse, statusCode: number, html: string): void {
  res.writeHead(statusCode, {
    "Content-Type": "text/html",
    "Access-Control-Allow-Origin": "*",
  });
  res.end(html);
}

/**
 * Create an HTTP server that handles API routes for the dashboard.
 * Does NOT call .listen() - that is the caller's responsibility.
 *
 * @param config - Optional application configuration. If not provided, getConfig() is called.
 * @returns An http.Server instance
 */
export function createServer(config?: AppConfig): http.Server {
  const cfg = config ?? getConfig();

  const server = http.createServer((req, res) => {
    const url = req.url || "/";
    const method = req.method || "GET";

    logger.debug("Incoming request", { method, url });

    // Check method
    if (method !== "GET") {
      sendJSON(res, 405, { error: "Method not allowed" });
      return;
    }

    try {
      // Route handlers
      if (url === "/api/tasks") {
        const tasks = loadTasks(cfg.vsmTasksDir);
        sendJSON(res, 200, tasks);
      } else if (url === "/api/metrics") {
        const tasks = loadTasks(cfg.vsmTasksDir);
        const metrics = computeMetrics(tasks);
        sendJSON(res, 200, metrics);
      } else if (url === "/api/health") {
        sendJSON(res, 200, {
          status: "ok",
          timestamp: new Date().toISOString(),
        });
      } else if (url === "/") {
        // Serve dashboard.html from disk
        const __filename = fileURLToPath(import.meta.url);
        const __dirname = path.dirname(__filename);
        const dashboardPath = path.join(__dirname, "dashboard.html");
        const html = fs.readFileSync(dashboardPath, "utf-8");
        sendHTML(res, 200, html);
      } else {
        sendJSON(res, 404, { error: "Not found" });
      }
    } catch (err) {
      logger.error("Internal server error", { url, error: err });
      sendJSON(res, 500, { error: "Internal server error" });
    }
  });

  return server;
}

/**
 * Create and start the HTTP server, listening on the configured port.
 * This function is intended for production use.
 */
export function startServer(): void {
  const config = getConfig();
  const server = createServer(config);

  server.listen(config.appPort, () => {
    logger.info(`Server listening on port ${config.appPort}`);
  });
}
