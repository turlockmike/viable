---
id: "0007"
title: "Create structured logger module"
status: done
assigned: carmack
priority: medium
created_by: grove
request: req-007-logger
---

## Task

Create a simple structured logger module with no external dependencies. The logger outputs formatted messages to console with configurable log levels.

## Requirements

- Create `app/src/logger.ts` with the following exports:
  - `LogLevel` — type: `"debug" | "info" | "warn" | "error"`
  - `Logger` — interface with methods: `info(msg: string, data?: unknown): void`, `warn(msg: string, data?: unknown): void`, `error(msg: string, data?: unknown): void`, `debug(msg: string, data?: unknown): void`
  - `createLogger(name: string, level?: LogLevel): Logger` — factory function that returns a logger instance
- Output format: `[TIMESTAMP] [LEVEL] [name] message {data}` where:
  - TIMESTAMP is an ISO-8601 timestamp
  - LEVEL is uppercase (DEBUG, INFO, WARN, ERROR)
  - name is the logger name passed to createLogger
  - data is JSON-serialized if present, omitted if not
- Log level filtering: only log messages at or above the current level
  - Level hierarchy: debug < info < warn < error
  - Default level: "info" (debug messages are suppressed by default)
- No external dependencies — use only console.log/warn/error

## Files to Read
- `app/tsconfig.json` — project config
- `app/package.json` — dependencies and scripts
- `app/src/math.ts` — reference for module style (JSDoc, exports)
- `app/src/__tests__/math.test.ts` — reference for test style (vitest, describe/it/expect)

## Files to Create/Modify
- `app/src/logger.ts` — logger implementation
- `app/src/__tests__/logger.test.ts` — tests

## Test Requirements
- Tests must cover:
  - `createLogger` returns an object with info, warn, error, debug methods
  - Default log level is "info" (debug messages are suppressed)
  - Custom log level can be set (e.g., "debug" enables debug messages)
  - Log level filtering: messages below the threshold are not output
  - Output format includes timestamp, level, name, and message
  - Output format includes JSON-serialized data when provided
  - Output format omits data portion when data is not provided
  - Each log method uses the correct console method (console.log for debug/info, console.warn for warn, console.error for error)
  - Logger name appears in output correctly
- Use `vi.spyOn(console, ...)` to capture and verify output

## Done When
- `npm test` passes from the `app/` directory
- All types are exported and importable
- `createLogger` correctly creates loggers with configurable names and levels
- No external dependencies added
- All test cases listed above pass
