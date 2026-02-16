/**
 * Add two numbers
 * @param a - First number
 * @param b - Second number
 * @returns The sum of a and b
 */
export function add(a: number, b: number): number {
  return a + b;
}

/**
 * Clamp a value to the range [min, max]
 * @param value - The value to clamp
 * @param min - Minimum value
 * @param max - Maximum value
 * @returns The clamped value
 * @throws RangeError if min > max
 */
export function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value) || Number.isNaN(min) || Number.isNaN(max)) {
    return NaN;
  }

  if (min > max) {
    throw new RangeError(`min (${min}) must be less than or equal to max (${max})`);
  }

  if (value < min) {
    return min;
  }

  if (value > max) {
    return max;
  }

  return value;
}

/**
 * Check if a number is even
 * @param n - The number to check
 * @returns true if n is an even integer, false otherwise
 */
export function isEven(n: number): boolean {
  if (Number.isNaN(n) || !Number.isFinite(n)) {
    return false;
  }

  if (!Number.isInteger(n)) {
    return false;
  }

  return n % 2 === 0;
}
