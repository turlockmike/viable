---
id: "0006"
title: "Create typed configuration module"
status: done
assigned: carmack
priority: medium
created_by: grove
request: req-006-config
---

## Task

Create a typed configuration module for the app that reads from environment variables with sensible defaults and validates inputs.

## Requirements

- Create `app/src/config.ts` with the following exports:
  - `AppConfig` — interface type with fields:
    - `appName: string`
    - `appPort: number`
    - `vsmTasksDir: string`
    - `vsmInboxDir: string`
    - `logLevel: string`
  - `getConfig()` — function that returns `AppConfig`, reading from environment variables:
    - `APP_NAME` (default: `"Viable Dashboard"`)
    - `APP_PORT` (default: `3000`) — must validate this is a valid number, throw an error if not
    - `VSM_TASKS_DIR` (default: `"../vsm/tasks"`)
    - `VSM_INBOX_DIR` (default: `"../vsm/inbox"`)
    - `LOG_LEVEL` (default: `"info"`)
- Create tests in `app/src/__tests__/config.test.ts`
- Tests must cover:
  - Returns correct defaults when no env vars are set
  - Reads values from environment variables when set
  - Validates that APP_PORT is a valid number
  - Throws an error when APP_PORT is not a valid number (e.g., "abc")
  - Handles edge cases: empty string env vars, port as "0", negative port, non-integer port
  - Config type is properly exported and usable

## Files to Read

- `app/tsconfig.json` — project config
- `app/package.json` — dependencies and scripts
- `app/src/math.ts` — reference for module style (JSDoc, exported functions)
- `app/src/__tests__/math.test.ts` — reference for test style (vitest, describe/it/expect)

## Files to Create/Modify

- `app/src/config.ts` — config type and getConfig function
- `app/src/__tests__/config.test.ts` — tests

## Done When

- `npm test` passes from the `app/` directory
- `AppConfig` type and `getConfig` function are exported
- Default values are correct
- Port validation works (throws on invalid, accepts valid)
- All test cases listed above pass

## Summary

Created the typed configuration module in `app/src/config.ts` with an exported `AppConfig` interface (appName, appPort, vsmTasksDir, vsmInboxDir, logLevel) and a `getConfig()` function that reads from environment variables with sensible defaults. Port validation throws a descriptive error for non-numeric APP_PORT values; empty strings fall back to the default port 3000. Comprehensive test suite with 10 test cases covers defaults, env var reading, valid/invalid port parsing, and edge cases (empty string, zero, negative, non-integer). All 112 tests pass (10 new + 102 existing). Dijkstra S2 validation: PASS (all 5 checks). Feynman S3* audit: PASS (no findings, 0 rework cycles).
