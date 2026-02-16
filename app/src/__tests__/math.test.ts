import { describe, it, expect } from 'vitest';
import { add, clamp, isEven } from '../math';

describe('add', () => {
  it('should add two positive numbers', () => {
    expect(add(2, 3)).toBe(5);
    expect(add(10, 20)).toBe(30);
  });

  it('should add negative numbers', () => {
    expect(add(-5, -3)).toBe(-8);
    expect(add(-10, 5)).toBe(-5);
  });

  it('should handle zero', () => {
    expect(add(0, 0)).toBe(0);
    expect(add(5, 0)).toBe(5);
    expect(add(0, -5)).toBe(-5);
  });

  it('should return NaN when given NaN', () => {
    expect(add(NaN, 5)).toBeNaN();
    expect(add(5, NaN)).toBeNaN();
    expect(add(NaN, NaN)).toBeNaN();
  });

  it('should handle Infinity', () => {
    expect(add(Infinity, 5)).toBe(Infinity);
    expect(add(5, Infinity)).toBe(Infinity);
    expect(add(-Infinity, 5)).toBe(-Infinity);
    expect(add(Infinity, Infinity)).toBe(Infinity);
    expect(add(-Infinity, -Infinity)).toBe(-Infinity);
    expect(add(Infinity, -Infinity)).toBeNaN();
  });
});

describe('clamp', () => {
  it('should clamp values within range', () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(7.5, 0, 10)).toBe(7.5);
  });

  it('should clamp values below minimum', () => {
    expect(clamp(-5, 0, 10)).toBe(0);
    expect(clamp(-100, -50, 50)).toBe(-50);
  });

  it('should clamp values above maximum', () => {
    expect(clamp(15, 0, 10)).toBe(10);
    expect(clamp(100, -50, 50)).toBe(50);
  });

  it('should handle zero', () => {
    expect(clamp(0, -10, 10)).toBe(0);
    expect(clamp(0, 0, 10)).toBe(0);
    expect(clamp(0, -10, 0)).toBe(0);
  });

  it('should handle negative ranges', () => {
    expect(clamp(-5, -10, -1)).toBe(-5);
    expect(clamp(-15, -10, -1)).toBe(-10);
    expect(clamp(0, -10, -1)).toBe(-1);
  });

  it('should return NaN when any input is NaN', () => {
    expect(clamp(NaN, 0, 10)).toBeNaN();
    expect(clamp(5, NaN, 10)).toBeNaN();
    expect(clamp(5, 0, NaN)).toBeNaN();
  });

  it('should throw RangeError when min > max', () => {
    expect(() => clamp(5, 10, 0)).toThrow(RangeError);
    expect(() => clamp(5, 10, 0)).toThrow('min (10) must be less than or equal to max (0)');
  });

  it('should handle Infinity for value', () => {
    expect(clamp(Infinity, 0, 10)).toBe(10);
    expect(clamp(-Infinity, 0, 10)).toBe(0);
    expect(clamp(Infinity, -Infinity, Infinity)).toBe(Infinity);
    expect(clamp(-Infinity, -Infinity, Infinity)).toBe(-Infinity);
  });

  it('should handle equal min and max', () => {
    expect(clamp(5, 10, 10)).toBe(10);
    expect(clamp(15, 10, 10)).toBe(10);
  });
});

describe('isEven', () => {
  it('should return true for even integers', () => {
    expect(isEven(0)).toBe(true);
    expect(isEven(2)).toBe(true);
    expect(isEven(4)).toBe(true);
    expect(isEven(100)).toBe(true);
  });

  it('should return true for negative even integers', () => {
    expect(isEven(-2)).toBe(true);
    expect(isEven(-4)).toBe(true);
    expect(isEven(-100)).toBe(true);
  });

  it('should return false for odd integers', () => {
    expect(isEven(1)).toBe(false);
    expect(isEven(3)).toBe(false);
    expect(isEven(99)).toBe(false);
  });

  it('should return false for negative odd integers', () => {
    expect(isEven(-1)).toBe(false);
    expect(isEven(-3)).toBe(false);
    expect(isEven(-99)).toBe(false);
  });

  it('should return false for non-integer values', () => {
    expect(isEven(1.5)).toBe(false);
    expect(isEven(2.5)).toBe(false);
    expect(isEven(0.1)).toBe(false);
    expect(isEven(-1.5)).toBe(false);
  });

  it('should return false for NaN', () => {
    expect(isEven(NaN)).toBe(false);
  });

  it('should return false for Infinity', () => {
    expect(isEven(Infinity)).toBe(false);
    expect(isEven(-Infinity)).toBe(false);
  });
});
