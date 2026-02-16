---
id: "0004"
title: "Create a date utilities module"
status: done
assigned: carmack
priority: medium
created_by: grove
request: req-004-date-utils
---

## Task

Create a date utilities module with three functions: `formatRelative`, `isToday`, and `startOfDay`. No external dependencies allowed.

## Requirements

- Create `app/src/date.ts` with the following exported functions:
  - `formatRelative(date: Date): string` -- returns a human-readable relative time string:
    - Less than 60 seconds ago: "just now"
    - Less than 60 minutes ago: "X minutes ago" (or "1 minute ago" for singular)
    - Less than 24 hours ago: "X hours ago" (or "1 hour ago" for singular)
    - Less than 2 days ago: "yesterday"
    - Otherwise: "X days ago" (or "1 day ago" for singular, though "yesterday" handles that case)
  - `isToday(date: Date): boolean` -- returns true if the given date falls on the current calendar day (same year, month, and day)
  - `startOfDay(date: Date): Date` -- returns a **new** Date object set to midnight (00:00:00.000) of the given date. Must not mutate the input.
- All functions must handle edge cases properly:
  - Invalid Date inputs (NaN dates) should be handled gracefully: `formatRelative` should return "unknown", `isToday` should return false, `startOfDay` should return an Invalid Date
  - Future dates for `formatRelative` should return "just now" or a reasonable fallback (not negative values)
- No external dependencies (no date-fns, no luxon, no moment)
- Create tests in `app/src/__tests__/date.test.ts`
- Tests must cover: normal cases, edge cases (invalid dates, boundary conditions, singular vs plural), and the `startOfDay` non-mutation guarantee

## Files to Read
- `app/tsconfig.json` -- project config
- `app/package.json` -- dependencies and scripts
- `app/src/greeting.ts` -- reference for module style
- `app/src/__tests__/greeting.test.ts` -- reference for test style
- `app/src/math.ts` -- reference for module style and edge case handling

## Files to Create/Modify
- `app/src/date.ts` -- the module
- `app/src/__tests__/date.test.ts` -- tests

## Done When
- `npm test` passes from the `app/` directory
- All edge cases covered in tests
- All three functions exported and importable
- No external dependencies added to package.json

## Summary

Created the date utilities module with three functions: `formatRelative(date)` (returns human-readable relative time strings with proper singular/plural handling and "yesterday" for 24-48h), `isToday(date)` (compares year/month/day in local time), and `startOfDay(date)` (returns new Date at midnight, non-mutating). All functions guard against invalid Date inputs. Comprehensive test suite covers 17 cases across all time ranges, boundary conditions (including 48h transition), singular/plural, invalid dates, future dates, and non-mutation guarantee. Dijkstra S2 validation: PASS (all 5 checks, 85 total tests). Feynman S3* audit: initial FAIL (dead code on line 40, missing boundary test), rework cycle 1 fixed both issues, re-audit PASS (0 remaining findings, 1 rework cycle).
