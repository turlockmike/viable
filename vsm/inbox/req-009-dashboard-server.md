# Request: Developer Dashboard — HTTP Server + Task API

> **STATUS: PROCESSED** — Task 0009 created and completed. See `vsm/tasks/0009-dashboard-server.md`.

Build the core of the developer dashboard: an HTTP server that serves a JSON API for the VSM task system.

## Requirements

1. **HTTP Server** — a simple Node.js HTTP server (no Express, no external deps) listening on the configured port
2. **Routes**:
   - `GET /api/tasks` — returns all tasks as JSON (read from vsm/tasks/*.md, parsed via parseTaskFrontmatter)
   - `GET /api/metrics` — returns task metrics as JSON (computed from task data)
   - `GET /api/health` — returns `{"status":"ok","timestamp":"..."}`
   - `GET /` — returns a simple HTML page (can be inline string for now)
3. Use the existing `config`, `task`, and `math` modules
4. Proper error handling — return 404 for unknown routes, 500 for server errors
5. CORS headers for local development
