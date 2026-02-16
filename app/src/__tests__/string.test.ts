import { describe, it, expect } from 'vitest';
import { truncate, slugify, capitalize } from '../string';

describe('truncate', () => {
  it('should truncate long strings', () => {
    expect(truncate('Hello, World!', 8)).toBe('Hello...');
    expect(truncate('This is a very long string', 10)).toBe('This is...');
  });

  it('should return original string if within maxLength', () => {
    expect(truncate('Short', 10)).toBe('Short');
    expect(truncate('Hello', 5)).toBe('Hello');
  });

  it('should handle custom suffix', () => {
    expect(truncate('Hello, World!', 8, '~')).toBe('Hello, ~');
    expect(truncate('Testing', 5, '...')).toBe('Te...');
  });

  it('should return empty string for empty input', () => {
    expect(truncate('', 10)).toBe('');
    expect(truncate('', 0)).toBe('');
  });

  it('should handle maxLength <= suffix length', () => {
    expect(truncate('Hello', 2, '...')).toBe('..');
    expect(truncate('Hello', 3, '...')).toBe('...');
    expect(truncate('Hello', 1, '...')).toBe('.');
    expect(truncate('Hello', 0, '...')).toBe('');
  });

  it('should return empty string for negative maxLength', () => {
    expect(truncate('Hello', -1)).toBe('');
    expect(truncate('Hello', -10)).toBe('');
  });

  it('should handle edge case where string length equals maxLength', () => {
    expect(truncate('Hello', 5)).toBe('Hello');
    expect(truncate('Test', 4)).toBe('Test');
  });

  it('should handle empty suffix', () => {
    expect(truncate('Hello, World!', 5, '')).toBe('Hello');
    expect(truncate('Test', 2, '')).toBe('Te');
  });
});

describe('slugify', () => {
  it('should convert string to lowercase slug', () => {
    expect(slugify('Hello World')).toBe('hello-world');
    expect(slugify('This is a Test')).toBe('this-is-a-test');
  });

  it('should replace spaces with hyphens', () => {
    expect(slugify('foo bar baz')).toBe('foo-bar-baz');
    expect(slugify('one two three')).toBe('one-two-three');
  });

  it('should remove special characters', () => {
    expect(slugify('Hello, World!')).toBe('hello-world');
    expect(slugify('Test@#$%String')).toBe('teststring');
    expect(slugify('foo&bar*baz')).toBe('foobarbaz');
  });

  it('should collapse multiple spaces/hyphens to single hyphen', () => {
    expect(slugify('foo   bar')).toBe('foo-bar');
    expect(slugify('test---string')).toBe('test-string');
    expect(slugify('a  b  c')).toBe('a-b-c');
  });

  it('should strip leading and trailing hyphens', () => {
    expect(slugify('-hello-')).toBe('hello');
    expect(slugify('--test--')).toBe('test');
    expect(slugify(' leading space')).toBe('leading-space');
    expect(slugify('trailing space ')).toBe('trailing-space');
  });

  it('should return empty string for empty input', () => {
    expect(slugify('')).toBe('');
  });

  it('should return empty string for only special characters', () => {
    expect(slugify('!@#$%^&*()')).toBe('');
    expect(slugify('---')).toBe('');
    expect(slugify('   ')).toBe('');
  });

  it('should handle mixed alphanumeric and special characters', () => {
    expect(slugify('Test123 String456')).toBe('test123-string456');
    expect(slugify('foo-bar')).toBe('foo-bar');
  });
});

describe('capitalize', () => {
  it('should capitalize first letter of each word', () => {
    expect(capitalize('hello world')).toBe('Hello World');
    expect(capitalize('this is a test')).toBe('This Is A Test');
  });

  it('should lowercase the rest of each word', () => {
    expect(capitalize('hELLO wORLD')).toBe('Hello World');
    expect(capitalize('tEST sTRING')).toBe('Test String');
  });

  it('should preserve multiple spaces between words', () => {
    expect(capitalize('hello  world')).toBe('Hello  World');
    expect(capitalize('foo   bar')).toBe('Foo   Bar');
  });

  it('should return empty string for empty input', () => {
    expect(capitalize('')).toBe('');
  });

  it('should handle single word', () => {
    expect(capitalize('hello')).toBe('Hello');
    expect(capitalize('WORLD')).toBe('World');
  });

  it('should handle mixed case words', () => {
    expect(capitalize('jAvAsCrIpT')).toBe('Javascript');
    expect(capitalize('tYpEScRiPt')).toBe('Typescript');
  });

  it('should handle single character words', () => {
    expect(capitalize('a b c')).toBe('A B C');
    expect(capitalize('i am a developer')).toBe('I Am A Developer');
  });

  it('should handle strings with tabs and newlines', () => {
    expect(capitalize('hello\tworld')).toBe('Hello\tWorld');
    expect(capitalize('foo\nbar')).toBe('Foo\nBar');
  });
});
