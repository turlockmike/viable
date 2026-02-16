---
id: "0002"
title: "Create a math utilities module"
status: done
assigned: carmack
priority: medium
created_by: grove
request: req-002-math-utils
---

## Task

Create a math utilities module with three functions: `add`, `clamp`, and `isEven`.

## Requirements

- Create `app/src/math.ts` with the following exported functions:
  - `add(a: number, b: number): number` — returns the sum of a and b
  - `clamp(value: number, min: number, max: number): number` — clamps value to the range [min, max]
  - `isEven(n: number): boolean` — returns true if n is even
- All functions must handle edge cases properly:
  - `add`: NaN inputs should return NaN. Infinity handling should follow standard JS arithmetic.
  - `clamp`: NaN inputs should return NaN. If min > max, throw a RangeError. Infinity values for value should clamp correctly.
  - `isEven`: NaN should return false. Infinity should return false. Non-integer values should return false.
- Create tests in `app/src/__tests__/math.test.ts`
- Tests must cover: normal cases, zero, negative numbers, NaN, Infinity, -Infinity, and relevant edge cases for each function

## Files to Read
- `app/tsconfig.json` — project config
- `app/package.json` — dependencies and scripts
- `app/src/greeting.ts` — reference for module style
- `app/src/__tests__/greeting.test.ts` — reference for test style

## Files to Create/Modify
- `app/src/math.ts` — the module
- `app/src/__tests__/math.test.ts` — tests

## Done When
- `npm test` passes from the `app/` directory
- All edge cases covered in tests
- All three functions exported and importable

## Summary

Created the math utilities module with three functions: `add(a, b)` (delegates to JS arithmetic for correct NaN/Infinity behavior), `clamp(value, min, max)` (NaN guard, RangeError on min>max, standard comparison for Infinity), and `isEven(n)` (guards against NaN, Infinity, and non-integers). Comprehensive test suite covers 21 cases across all required edge case categories. All 24 tests pass (21 new + 3 existing). Dijkstra S2 validation: PASS (all 5 checks). Feynman S3* audit: PASS (no findings, 0 rework cycles).
