/**
 * Group array items by a property value
 * @param items - The array to group
 * @param key - The property to group by
 * @returns A record mapping property values (as strings) to arrays of matching items
 */
export function groupBy<T>(items: T[], key: keyof T): Record<string, T[]> {
  const result: Record<string, T[]> = {};

  for (const item of items) {
    const value = String(item[key]);
    if (!(value in result)) {
      result[value] = [];
    }
    result[value].push(item);
  }

  return result;
}

/**
 * Return array with duplicates removed, preserving original order
 * @param items - The array to deduplicate
 * @returns A new array with duplicates removed using strict equality
 */
export function unique<T>(items: T[]): T[] {
  const seen = new Set<T>();
  const result: T[] = [];

  for (const item of items) {
    if (!seen.has(item)) {
      seen.add(item);
      result.push(item);
    }
  }

  return result;
}

/**
 * Split array into chunks of the given size
 * @param items - The array to split
 * @param size - The maximum size of each chunk
 * @returns An array of chunks, where the last chunk may be smaller
 * @throws RangeError if size is less than 1 or not an integer
 */
export function chunk<T>(items: T[], size: number): T[][] {
  if (!Number.isInteger(size)) {
    throw new RangeError(`size must be an integer, got ${size}`);
  }

  if (size < 1) {
    throw new RangeError(`size must be at least 1, got ${size}`);
  }

  if (items.length === 0) {
    return [];
  }

  const result: T[][] = [];

  for (let i = 0; i < items.length; i += size) {
    result.push(items.slice(i, i + size));
  }

  return result;
}

/**
 * Sort array by a property value
 * @param items - The array to sort
 * @param key - The property to sort by
 * @param order - Sort direction, "asc" (default) or "desc"
 * @returns A new sorted array (does not mutate the input)
 */
export function sortBy<T>(items: T[], key: keyof T, order: "asc" | "desc" = "asc"): T[] {
  const copy = [...items];

  copy.sort((a, b) => {
    const aVal = a[key];
    const bVal = b[key];

    let comparison: number;

    if (aVal < bVal) {
      comparison = -1;
    } else if (aVal > bVal) {
      comparison = 1;
    } else {
      comparison = 0;
    }

    return order === "desc" ? -comparison : comparison;
  });

  return copy;
}
