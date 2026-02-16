---
id: "0009"
title: "Developer Dashboard — HTTP Server + Task API"
status: done
assigned: carmack
priority: high
created_by: grove
---

## Description

Build the core of the developer dashboard: an HTTP server that serves a JSON API for the VSM task system.

## Requirements

1. **HTTP Server** (`app/src/server.ts`) — a simple Node.js HTTP server using the built-in `http` module (NO external dependencies) listening on the configured port from `getConfig()`.

2. **Routes**:
   - `GET /api/tasks` — reads all `*.md` files from the tasks directory (via `getConfig().vsmTasksDir`), parses each with `parseTaskFrontmatter`, returns the array as JSON. Silently skip files that fail to parse.
   - `GET /api/metrics` — computes `TaskMetrics` from the parsed tasks: count by status, total, completionPct (done/total * 100), reworkPct (failed/total * 100). Return as JSON.
   - `GET /api/health` — returns `{"status":"ok","timestamp":"<ISO string>"}`.
   - `GET /` — returns a simple HTML page with the app name and a link to `/api/tasks`.
   - All other routes return 404 JSON: `{"error":"Not found"}`.

3. **Error handling**:
   - Unknown routes: 404 with JSON body.
   - Server errors in route handlers: 500 with `{"error":"Internal server error"}`.
   - Non-GET methods: 405 with `{"error":"Method not allowed"}`.

4. **CORS headers**: Set `Access-Control-Allow-Origin: *` on all responses.

5. **Modules to use**:
   - `getConfig()` from `./config` for port and tasks dir path
   - `parseTaskFrontmatter()` from `./task` for parsing task files
   - `createLogger()` from `./logger` for logging
   - `TaskMetrics` type from `./task`
   - Node.js built-in `http`, `fs`, `path` — NO external dependencies

6. **Tests** (`app/src/__tests__/server.test.ts`):
   - Use vitest. Follow the existing test patterns (see `config.test.ts`, `task.test.ts`).
   - Test each route handler's response status code, content-type, and body.
   - Test 404 for unknown routes, 405 for non-GET, CORS headers.
   - Use `fs.mkdtempSync` to create a temp directory with test task files for integration tests.
   - Test that the server starts and responds, then closes cleanly.
   - The server module must export a `createServer` function (not auto-start) so tests can create/destroy server instances.

7. **Module structure**:
   - Export `createServer(config?: AppConfig)` that returns `http.Server` (does NOT call `.listen()`)
   - Export `startServer()` that creates and starts the server (calls `.listen()`)
   - The file should NOT auto-start when imported (no top-level side effects)

## Acceptance Criteria

- [x] `npm test` passes with all new tests
- [x] `npm run lint` passes (tsc --noEmit)
- [x] No external dependencies added
- [x] CORS headers present on all responses
- [x] Proper error codes (404, 405, 500)
- [x] Server reads tasks from disk using config paths
- [x] TaskMetrics computed correctly from task data

## Summary

HTTP server implemented in `app/src/server.ts` using only Node.js built-in modules (http, fs, path). Exports `createServer(config?)` and `startServer()`. Serves 4 routes: GET /api/tasks (parsed task list from disk), GET /api/metrics (computed TaskMetrics), GET /api/health (status check), GET / (HTML landing page). Handles 404, 405, 500 errors with JSON responses. CORS headers on all responses. 13 integration tests in `app/src/__tests__/server.test.ts` cover all routes, error codes, edge cases (empty dir, missing dir, unparseable files, non-.md files, zero-task metrics). All 153 tests pass. Dijkstra S2: PASS (all 5 checks). Feynman S3*: PASS (all 17 audit items).
