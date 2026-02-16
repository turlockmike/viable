import { describe, it, expect } from 'vitest';
import { greet } from '../greeting';

describe('greet', () => {
  it('should greet a person by name', () => {
    expect(greet('Alice')).toBe('Hello, Alice! Welcome to Viable.');
    expect(greet('Bob')).toBe('Hello, Bob! Welcome to Viable.');
  });

  it('should return default greeting for empty string', () => {
    expect(greet('')).toBe('Hello, World! Welcome to Viable.');
  });

  it('should return default greeting for whitespace-only string', () => {
    expect(greet('   ')).toBe('Hello, World! Welcome to Viable.');
    expect(greet('\t')).toBe('Hello, World! Welcome to Viable.');
    expect(greet('\n')).toBe('Hello, World! Welcome to Viable.');
  });
});
