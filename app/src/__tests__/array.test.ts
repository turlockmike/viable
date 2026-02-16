import { describe, it, expect } from 'vitest';
import { groupBy, unique, chunk, sortBy } from '../array';

describe('groupBy', () => {
  it('should return empty object for empty array', () => {
    expect(groupBy([], 'id' as never)).toEqual({});
  });

  it('should group items into a single group', () => {
    const items = [
      { name: 'Alice', role: 'dev' },
      { name: 'Bob', role: 'dev' },
    ];
    expect(groupBy(items, 'role')).toEqual({
      dev: [
        { name: 'Alice', role: 'dev' },
        { name: 'Bob', role: 'dev' },
      ],
    });
  });

  it('should group items into multiple groups', () => {
    const items = [
      { name: 'Alice', role: 'dev' },
      { name: 'Bob', role: 'qa' },
      { name: 'Charlie', role: 'dev' },
      { name: 'Diana', role: 'qa' },
      { name: 'Eve', role: 'pm' },
    ];
    const result = groupBy(items, 'role');
    expect(result).toEqual({
      dev: [
        { name: 'Alice', role: 'dev' },
        { name: 'Charlie', role: 'dev' },
      ],
      qa: [
        { name: 'Bob', role: 'qa' },
        { name: 'Diana', role: 'qa' },
      ],
      pm: [
        { name: 'Eve', role: 'pm' },
      ],
    });
  });

  it('should handle non-existent key with undefined values', () => {
    const items = [
      { name: 'Alice' },
      { name: 'Bob' },
    ];
    const result = groupBy(items, 'role' as keyof (typeof items)[0]);
    expect(result).toEqual({
      undefined: [
        { name: 'Alice' },
        { name: 'Bob' },
      ],
    });
  });

  it('should coerce numeric property values to strings', () => {
    const items = [
      { name: 'Alice', age: 30 },
      { name: 'Bob', age: 25 },
      { name: 'Charlie', age: 30 },
    ];
    const result = groupBy(items, 'age');
    expect(result['30']).toHaveLength(2);
    expect(result['25']).toHaveLength(1);
  });
});

describe('unique', () => {
  it('should return empty array for empty input', () => {
    expect(unique([])).toEqual([]);
  });

  it('should return same elements when no duplicates', () => {
    expect(unique([1, 2, 3])).toEqual([1, 2, 3]);
  });

  it('should remove duplicate numbers', () => {
    expect(unique([1, 2, 2, 3, 1, 4, 3])).toEqual([1, 2, 3, 4]);
  });

  it('should remove duplicate strings', () => {
    expect(unique(['a', 'b', 'a', 'c', 'b'])).toEqual(['a', 'b', 'c']);
  });

  it('should preserve original order', () => {
    expect(unique([3, 1, 4, 1, 5, 9, 2, 6, 5, 3])).toEqual([3, 1, 4, 5, 9, 2, 6]);
  });

  it('should use reference equality for objects', () => {
    const obj1 = { id: 1 };
    const obj2 = { id: 2 };
    const obj3 = { id: 1 }; // same shape as obj1 but different reference
    const result = unique([obj1, obj2, obj1, obj3]);
    expect(result).toEqual([obj1, obj2, obj3]);
    expect(result).toHaveLength(3);
  });

  it('should return new array', () => {
    const input = [1, 2, 3];
    const result = unique(input);
    expect(result).toEqual(input);
    expect(result).not.toBe(input);
  });
});

describe('chunk', () => {
  it('should return empty array for empty input', () => {
    expect(chunk([], 3)).toEqual([]);
  });

  it('should split array into evenly sized chunks', () => {
    expect(chunk([1, 2, 3, 4, 5, 6], 2)).toEqual([[1, 2], [3, 4], [5, 6]]);
    expect(chunk([1, 2, 3, 4, 5, 6], 3)).toEqual([[1, 2, 3], [4, 5, 6]]);
  });

  it('should handle uneven last chunk', () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(chunk([1, 2, 3, 4, 5], 3)).toEqual([[1, 2, 3], [4, 5]]);
  });

  it('should handle size larger than array', () => {
    expect(chunk([1, 2, 3], 10)).toEqual([[1, 2, 3]]);
  });

  it('should handle size of 1', () => {
    expect(chunk([1, 2, 3], 1)).toEqual([[1], [2], [3]]);
  });

  it('should throw RangeError for size less than 1', () => {
    expect(() => chunk([1, 2, 3], 0)).toThrow(RangeError);
    expect(() => chunk([1, 2, 3], 0)).toThrow('size must be at least 1, got 0');
    expect(() => chunk([1, 2, 3], -1)).toThrow(RangeError);
    expect(() => chunk([1, 2, 3], -5)).toThrow('size must be at least 1, got -5');
  });

  it('should throw RangeError for non-integer size', () => {
    expect(() => chunk([1, 2, 3], 1.5)).toThrow(RangeError);
    expect(() => chunk([1, 2, 3], 1.5)).toThrow('size must be an integer, got 1.5');
    expect(() => chunk([1, 2, 3], 2.7)).toThrow(RangeError);
  });
});

describe('sortBy', () => {
  it('should return empty array for empty input', () => {
    expect(sortBy([], 'id' as never)).toEqual([]);
  });

  it('should sort ascending by default', () => {
    const items = [
      { name: 'Charlie', age: 30 },
      { name: 'Alice', age: 25 },
      { name: 'Bob', age: 35 },
    ];
    const result = sortBy(items, 'age');
    expect(result.map(i => i.name)).toEqual(['Alice', 'Charlie', 'Bob']);
  });

  it('should sort descending when specified', () => {
    const items = [
      { name: 'Charlie', age: 30 },
      { name: 'Alice', age: 25 },
      { name: 'Bob', age: 35 },
    ];
    const result = sortBy(items, 'age', 'desc');
    expect(result.map(i => i.name)).toEqual(['Bob', 'Charlie', 'Alice']);
  });

  it('should sort by string properties', () => {
    const items = [
      { name: 'Charlie', age: 30 },
      { name: 'Alice', age: 25 },
      { name: 'Bob', age: 35 },
    ];
    const result = sortBy(items, 'name');
    expect(result.map(i => i.name)).toEqual(['Alice', 'Bob', 'Charlie']);
  });

  it('should sort by string properties descending', () => {
    const items = [
      { name: 'Charlie', age: 30 },
      { name: 'Alice', age: 25 },
      { name: 'Bob', age: 35 },
    ];
    const result = sortBy(items, 'name', 'desc');
    expect(result.map(i => i.name)).toEqual(['Charlie', 'Bob', 'Alice']);
  });

  it('should sort by numeric properties', () => {
    const items = [
      { id: 3, value: 100 },
      { id: 1, value: 300 },
      { id: 2, value: 200 },
    ];
    const result = sortBy(items, 'id');
    expect(result.map(i => i.id)).toEqual([1, 2, 3]);
  });

  it('should not mutate the input array', () => {
    const items = [
      { name: 'Charlie', age: 30 },
      { name: 'Alice', age: 25 },
      { name: 'Bob', age: 35 },
    ];
    const original = [...items];
    sortBy(items, 'age');
    expect(items).toEqual(original);
  });

  it('should return a new array', () => {
    const items = [
      { name: 'Alice', age: 25 },
    ];
    const result = sortBy(items, 'age');
    expect(result).not.toBe(items);
  });

  it('should handle stable sort behavior', () => {
    const items = [
      { name: 'Charlie', group: 'A' },
      { name: 'Alice', group: 'B' },
      { name: 'Bob', group: 'A' },
      { name: 'Diana', group: 'B' },
    ];
    const result = sortBy(items, 'group');
    // Within group 'A', original order (Charlie, Bob) should be preserved
    const groupA = result.filter(i => i.group === 'A');
    expect(groupA.map(i => i.name)).toEqual(['Charlie', 'Bob']);
    // Within group 'B', original order (Alice, Diana) should be preserved
    const groupB = result.filter(i => i.group === 'B');
    expect(groupB.map(i => i.name)).toEqual(['Alice', 'Diana']);
  });
});
