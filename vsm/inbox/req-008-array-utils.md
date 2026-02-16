# Request: Array Utilities — PROCESSED

> **Status**: PROCESSED on 2026-02-16
> **Task**: 0008-array-utils

Add array utility functions:

1. `groupBy<T>(items: T[], key: keyof T)` — group array items by a property value
2. `unique<T>(items: T[])` — return array with duplicates removed (preserving order)
3. `chunk<T>(items: T[], size: number)` — split array into chunks of the given size
4. `sortBy<T>(items: T[], key: keyof T, order?: "asc" | "desc")` — sort array by property
