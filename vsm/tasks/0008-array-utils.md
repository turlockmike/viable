---
id: "0008"
title: "Array utility functions"
status: done
assigned: carmack
priority: medium
created_by: grove
request: req-008-array-utils
---

## Task

Create array utility functions for the developer dashboard. These are generic, reusable functions that operate on arrays of objects.

## Requirements

- Create `app/src/array.ts` with the following exported functions:

  - `groupBy<T>(items: T[], key: keyof T): Record<string, T[]>` -- group array items by a property value. The property value is coerced to a string for the record key. Returns an empty object for an empty array.

  - `unique<T>(items: T[]): T[]` -- return array with duplicates removed, preserving original order. Uses strict equality (`===`) for comparison. For primitives this is straightforward; for object references, only reference-identical duplicates are removed.

  - `chunk<T>(items: T[], size: number): T[][]` -- split array into chunks of the given size. The last chunk may be smaller. Throws a `RangeError` if `size` is less than 1 or not an integer.

  - `sortBy<T>(items: T[], key: keyof T, order?: "asc" | "desc"): T[]` -- sort array by a property value. Default order is `"asc"`. Must return a NEW array (do not mutate the input). Supports numeric and string comparison (use `<` / `>` operators).

- Create tests in `app/src/__tests__/array.test.ts`
- Tests must cover:
  - `groupBy`: empty array, single group, multiple groups, non-existent key (undefined values)
  - `unique`: empty array, no duplicates, with duplicates (numbers, strings), preserves order, object references
  - `chunk`: empty array, evenly divisible, uneven last chunk, size larger than array, size of 1, throws on size < 1, throws on non-integer size
  - `sortBy`: empty array, ascending (default), descending, string properties, numeric properties, returns new array (no mutation), stable sort behavior

## Files to Read

- `app/tsconfig.json` -- project config
- `app/package.json` -- dependencies and scripts
- `app/src/math.ts` -- reference for module style and JSDoc convention
- `app/src/string.ts` -- reference for module style
- `app/src/__tests__/math.test.ts` -- reference for test style (vitest, describe/it/expect)

## Files to Create/Modify

- `app/src/array.ts` -- array utility functions
- `app/src/__tests__/array.test.ts` -- tests

## Done When

- `npm test` passes from the `app/` directory
- All four functions are exported and importable
- All test cases listed above pass
- No external dependencies added
- TypeScript compiles with `--noEmit` (lint check passes)
- JSDoc comments on all exported functions following the convention in `math.ts`
