# Request: Configuration Module — PROCESSED

> Task 0006 created and completed. See vsm/tasks/0006-config.md.

Create a typed configuration module for the app:

1. `getConfig()` — returns the app configuration object, reading from environment variables with sensible defaults
2. Config values needed:
   - `APP_NAME` (default: "Viable Dashboard")
   - `APP_PORT` (default: 3000)
   - `VSM_TASKS_DIR` (default: "../vsm/tasks")
   - `VSM_INBOX_DIR` (default: "../vsm/inbox")
   - `LOG_LEVEL` (default: "info")
3. Validate that port is a valid number
4. Export the config type so other modules can use it
