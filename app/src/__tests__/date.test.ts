import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { formatRelative, isToday, startOfDay } from '../date';

describe('formatRelative', () => {
  beforeEach(() => {
    // Fix current time to 2026-02-16 12:00:00
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-02-16T12:00:00.000Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should return "just now" for dates less than 60 seconds ago', () => {
    const now = new Date();
    const thirtySecondsAgo = new Date(now.getTime() - 30 * 1000);
    const fiftyNineSecondsAgo = new Date(now.getTime() - 59 * 1000);

    expect(formatRelative(now)).toBe('just now');
    expect(formatRelative(thirtySecondsAgo)).toBe('just now');
    expect(formatRelative(fiftyNineSecondsAgo)).toBe('just now');
  });

  it('should return "X minutes ago" for dates less than 60 minutes ago', () => {
    const now = new Date();
    const oneMinuteAgo = new Date(now.getTime() - 60 * 1000);
    const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000);
    const fiftyNineMinutesAgo = new Date(now.getTime() - 59 * 60 * 1000);

    expect(formatRelative(oneMinuteAgo)).toBe('1 minute ago');
    expect(formatRelative(fiveMinutesAgo)).toBe('5 minutes ago');
    expect(formatRelative(fiftyNineMinutesAgo)).toBe('59 minutes ago');
  });

  it('should return "X hours ago" for dates less than 24 hours ago', () => {
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const fiveHoursAgo = new Date(now.getTime() - 5 * 60 * 60 * 1000);
    const twentyThreeHoursAgo = new Date(now.getTime() - 23 * 60 * 60 * 1000);

    expect(formatRelative(oneHourAgo)).toBe('1 hour ago');
    expect(formatRelative(fiveHoursAgo)).toBe('5 hours ago');
    expect(formatRelative(twentyThreeHoursAgo)).toBe('23 hours ago');
  });

  it('should return "yesterday" for dates between 24 and 48 hours ago', () => {
    const now = new Date();
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const fortySevenHoursAgo = new Date(now.getTime() - 47 * 60 * 60 * 1000);
    const fortyEightHoursAgo = new Date(now.getTime() - 48 * 60 * 60 * 1000);

    expect(formatRelative(twentyFourHoursAgo)).toBe('yesterday');
    expect(formatRelative(fortySevenHoursAgo)).toBe('yesterday');
    expect(formatRelative(fortyEightHoursAgo)).toBe('2 days ago');
  });

  it('should return "X days ago" for dates older than 2 days', () => {
    const now = new Date();
    const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
    const fiveDaysAgo = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    expect(formatRelative(twoDaysAgo)).toBe('2 days ago');
    expect(formatRelative(fiveDaysAgo)).toBe('5 days ago');
    expect(formatRelative(thirtyDaysAgo)).toBe('30 days ago');
  });

  it('should return "unknown" for invalid dates', () => {
    const invalidDate = new Date('invalid');
    expect(formatRelative(invalidDate)).toBe('unknown');
  });

  it('should return "just now" for future dates', () => {
    const now = new Date();
    const futureDate = new Date(now.getTime() + 60 * 60 * 1000);
    expect(formatRelative(futureDate)).toBe('just now');
  });
});

describe('isToday', () => {
  beforeEach(() => {
    // Fix current time to 2026-02-16 12:00:00 local time
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 1, 16, 12, 0, 0, 0)); // Month is 0-indexed
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should return true for dates on the current day', () => {
    const midnight = new Date(2026, 1, 16, 0, 0, 0, 0);
    const noon = new Date(2026, 1, 16, 12, 0, 0, 0);
    const almostMidnight = new Date(2026, 1, 16, 23, 59, 59, 999);

    expect(isToday(midnight)).toBe(true);
    expect(isToday(noon)).toBe(true);
    expect(isToday(almostMidnight)).toBe(true);
  });

  it('should return false for dates on different days', () => {
    const yesterday = new Date(2026, 1, 15, 12, 0, 0, 0);
    const tomorrow = new Date(2026, 1, 17, 12, 0, 0, 0);

    expect(isToday(yesterday)).toBe(false);
    expect(isToday(tomorrow)).toBe(false);
  });

  it('should return false for dates in different years', () => {
    const lastYear = new Date(2025, 1, 16, 12, 0, 0, 0);
    const nextYear = new Date(2027, 1, 16, 12, 0, 0, 0);

    expect(isToday(lastYear)).toBe(false);
    expect(isToday(nextYear)).toBe(false);
  });

  it('should return false for invalid dates', () => {
    const invalidDate = new Date('invalid');
    expect(isToday(invalidDate)).toBe(false);
  });
});

describe('startOfDay', () => {
  it('should return midnight for a given date', () => {
    const date = new Date(2026, 1, 16, 15, 30, 45, 123);
    const result = startOfDay(date);

    expect(result.getHours()).toBe(0);
    expect(result.getMinutes()).toBe(0);
    expect(result.getSeconds()).toBe(0);
    expect(result.getMilliseconds()).toBe(0);
  });

  it('should preserve the date part', () => {
    const date = new Date(2026, 1, 16, 15, 30, 45, 123);
    const result = startOfDay(date);

    expect(result.getFullYear()).toBe(date.getFullYear());
    expect(result.getMonth()).toBe(date.getMonth());
    expect(result.getDate()).toBe(date.getDate());
  });

  it('should not mutate the input date', () => {
    const date = new Date(2026, 1, 16, 15, 30, 45, 123);
    const originalTime = date.getTime();

    startOfDay(date);

    expect(date.getTime()).toBe(originalTime);
  });

  it('should handle dates already at midnight', () => {
    const midnight = new Date(2026, 1, 16, 0, 0, 0, 0);
    const result = startOfDay(midnight);

    expect(result.getTime()).toBe(midnight.getTime());
  });

  it('should return Invalid Date for invalid input', () => {
    const invalidDate = new Date('invalid');
    const result = startOfDay(invalidDate);

    expect(Number.isNaN(result.getTime())).toBe(true);
  });

  it('should work for dates at end of day', () => {
    const date = new Date(2026, 1, 16, 23, 59, 59, 999);
    const result = startOfDay(date);

    expect(result.getHours()).toBe(0);
    expect(result.getMinutes()).toBe(0);
    expect(result.getSeconds()).toBe(0);
    expect(result.getMilliseconds()).toBe(0);
  });
});
