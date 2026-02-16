# Request: Developer Dashboard — HTML Dashboard UI — PROCESSED

Build a single-page HTML dashboard that displays the VSM system status. This is served by the HTTP server from req-009.

## Requirements

1. **Single HTML file** at `app/src/dashboard.html` (served as a string by the server, or read from file)
2. **Sections**:
   - Header with app name and system status indicator (green = all tasks healthy)
   - Task list showing all tasks with: id, title, status badge (color-coded), assigned agent, priority
   - Metrics panel showing: total tasks, completion rate, pending/in-progress/done counts
   - Agent roster showing the 4 agents with their roles
3. **Styling**: Clean, minimal CSS (inline in the HTML). Dark theme. Monospace font.
4. **Data loading**: Fetch from `/api/tasks` and `/api/metrics` on page load
5. **Auto-refresh**: Poll every 30 seconds
6. No frameworks — vanilla HTML/CSS/JS only
