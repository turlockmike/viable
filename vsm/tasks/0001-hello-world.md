---
id: "0001"
title: "Create a greeting module"
status: done
assigned: carmack
priority: medium
created_by: human
---

## Task

Create a simple greeting module in the dashboard app.

## Requirements

- Create `app/src/greeting.ts` with a `greet(name: string): string` function
- The function should return `"Hello, {name}! Welcome to Viable."`
- If name is empty, return `"Hello, World! Welcome to Viable."`
- Create tests in `app/src/__tests__/greeting.test.ts`
- Tests must cover: normal name, empty string, whitespace-only string

## Files to Read
- `app/tsconfig.json` — project config
- `app/package.json` — dependencies and scripts

## Files to Create/Modify
- `app/src/greeting.ts` — the module
- `app/src/__tests__/greeting.test.ts` — tests

## Done When
- `npm test` passes from the `app/` directory
- All three test cases covered
- Function exported and importable

## Summary

Created the greeting module with the `greet()` function that handles normal names, empty strings, and whitespace-only strings by trimming input and returning a default greeting when appropriate. Implemented comprehensive tests covering all three required cases (normal name, empty string, whitespace-only). All tests pass successfully (3/3 passed).
