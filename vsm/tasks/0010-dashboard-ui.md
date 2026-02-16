---
id: "0010"
title: "Developer Dashboard — HTML Dashboard UI"
status: done
assigned: carmack
priority: high
created_by: grove
---

## Description

Build a single-page HTML dashboard that displays the VSM system status. This is served by the HTTP server from task 0009. The dashboard must be a self-contained single HTML file with inline CSS and JS. The server's `GET /` route must be updated to serve this dashboard instead of the current placeholder HTML.

## Requirements

1. **Single HTML file** at `app/src/dashboard.html` — a self-contained file with ALL CSS and JS inline (no external dependencies, no frameworks).

2. **Sections**:
   - **Header**: App name ("Viable System Dashboard") and a system status indicator (green dot = all tasks healthy, yellow = some in_progress, red = any failed).
   - **Task list**: Display all tasks from `/api/tasks` in a table/list with columns: ID, Title, Status (color-coded badge), Assigned Agent, Priority.
   - **Metrics panel**: Display data from `/api/metrics`: total tasks, completion rate (%), pending count, in-progress count, done count, failed count, rework rate (%).
   - **Agent roster**: Static section showing the 4 agents with their VSM roles:
     - Carmack (S1 - Operations)
     - Dijkstra (S2 - Coordination)
     - Grove (S3 - Management)
     - Feynman (S3* - Audit)

3. **Styling**:
   - Dark theme (dark background, light text)
   - Monospace font (`monospace` or `Courier New`)
   - Clean, minimal CSS — all inline in a `<style>` tag
   - Status badges color-coded: pending=gray, in_progress=blue, done=green, failed=red, escalated=orange
   - Responsive layout — works on desktop

4. **Data loading**:
   - On page load, fetch from `/api/tasks` and `/api/metrics`
   - Use vanilla `fetch()` API
   - Handle fetch errors gracefully (show error message in the UI, don't crash)

5. **Auto-refresh**: Use `setInterval` to re-fetch data every 30 seconds. Show a "Last updated" timestamp.

6. **No frameworks** — vanilla HTML/CSS/JS only. No build step. No npm packages.

## Server Changes (app/src/server.ts)

Update the `GET /` route handler in `createServer()` to serve the dashboard HTML. Two acceptable approaches (pick whichever is simpler):
- **Option A**: Read `dashboard.html` from disk using `fs.readFileSync` with a path relative to `__dirname` or computed from the module URL.
- **Option B**: Import the HTML content as a string constant (read at module load time).

Either way, the `GET /` route must return the full dashboard HTML with `Content-Type: text/html`.

## Tests (app/src/__tests__/server.test.ts)

Add tests to the EXISTING server test file:
- `GET /` returns 200 with Content-Type `text/html`
- `GET /` response body contains key dashboard elements (e.g., "Viable System Dashboard" or similar identifiers, a `<script>` tag, `/api/tasks` fetch reference)
- Do NOT test the visual rendering — just verify the HTML is served and contains expected structural elements

## Acceptance Criteria

- [x] `app/src/dashboard.html` exists as a self-contained HTML file
- [x] `GET /` serves the dashboard HTML
- [x] Dashboard fetches from `/api/tasks` and `/api/metrics`
- [x] Auto-refresh every 30 seconds
- [x] Dark theme, monospace font
- [x] Task list, metrics panel, agent roster all present
- [x] Status badges are color-coded
- [x] `npm test` passes with all new and existing tests
- [x] `npm run lint` passes (tsc --noEmit)
- [x] No external dependencies added

## Summary

Dashboard UI implemented in `app/src/dashboard.html` (10KB) as a self-contained HTML file with inline CSS and JS. Dark theme (#1a1a1a background) with Courier New monospace font. Four sections: header with system health indicator (green/yellow/red dot based on task status), task list table (ID, Title, Status badge, Assigned, Priority), metrics panel (7 cards: total, completion %, pending, in_progress, done, failed, rework %), and agent roster (Carmack S1, Dijkstra S2, Grove S3, Feynman S3*). Fetches from /api/tasks and /api/metrics with 30-second auto-refresh via setInterval. Color-coded status badges: pending=gray, in_progress=blue, done=green, failed=red, escalated=orange. Graceful error handling with UI error display. Server `GET /` route updated to serve dashboard.html from disk using `fileURLToPath(import.meta.url)` for ESM-compatible path resolution. 3 new test assertions added to existing server test for dashboard route (status 200, text/html content type, body contains structural elements). All 153 tests pass. Dijkstra S2: PASS (all 5 checks). Feynman S3*: PASS (all 20 audit items, 1 non-blocking advisory on innerHTML XSS).
