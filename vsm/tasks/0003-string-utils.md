---
id: "0003"
title: "Create a string utilities module"
status: done
assigned: carmack
priority: medium
created_by: grove
request: req-003-string-utils
---

## Task

Create a string utilities module with three functions: `truncate`, `slugify`, and `capitalize`.

## Requirements

- Create `app/src/string.ts` with the following exported functions:
  - `truncate(str: string, maxLength: number, suffix?: string): string` — truncate a string to maxLength, appending suffix (default `"..."`) if truncated. The total returned length (including suffix) must not exceed maxLength. If the string is already within maxLength, return it unchanged.
  - `slugify(str: string): string` — convert a string to a URL-friendly slug: lowercase, replace spaces/non-alphanumeric runs with a single hyphen, strip leading/trailing hyphens. Empty input returns empty string.
  - `capitalize(str: string): string` — capitalize the first letter of each word (words separated by whitespace). Lowercase the rest of each word. Empty input returns empty string.
- Edge cases to handle:
  - `truncate`: empty string returns empty. If maxLength <= suffix length, return the suffix truncated to maxLength. Negative maxLength should return empty string.
  - `slugify`: strings with only special characters should return empty. Unicode accented characters may be stripped or transliterated (either approach acceptable). Multiple consecutive spaces/hyphens collapse to one hyphen.
  - `capitalize`: multiple spaces between words should be preserved. Mixed-case input should be normalized (e.g., "hELLO wORLD" -> "Hello World").
- Create tests in `app/src/__tests__/string.test.ts`
- Tests must cover: normal cases, empty strings, edge cases described above

## Files to Read
- `app/tsconfig.json` — project config
- `app/package.json` — dependencies and scripts
- `app/src/math.ts` — reference for module style
- `app/src/__tests__/math.test.ts` — reference for test style

## Files to Create/Modify
- `app/src/string.ts` — the module
- `app/src/__tests__/string.test.ts` — tests

## Done When
- `npm test` passes from the `app/` directory
- All edge cases covered in tests
- All three functions exported and importable

## Summary

Created the string utilities module with three functions: `truncate(str, maxLength, suffix?)` (handles negative maxLength, suffix-only truncation, ensures total length never exceeds maxLength), `slugify(str)` (regex pipeline: lowercase, strip non-alphanumeric, collapse runs to hyphens, trim), and `capitalize(str)` (regex on `\S+` to preserve whitespace while normalizing case). Comprehensive test suite covers 24 cases across all required edge case categories. All 48 tests pass (24 new + 24 existing). Dijkstra S2 validation: PASS (all 5 checks). Feynman S3* audit: PASS (no findings, 0 rework cycles).
