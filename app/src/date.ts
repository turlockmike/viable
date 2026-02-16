/**
 * Format a date as a human-readable relative time string
 * @param date - The date to format
 * @returns A relative time string (e.g., "just now", "5 minutes ago", "yesterday")
 */
export function formatRelative(date: Date): string {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return "unknown";
  }

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();

  // Handle future dates
  if (diffMs < 0) {
    return "just now";
  }

  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSeconds < 60) {
    return "just now";
  }

  if (diffMinutes < 60) {
    return diffMinutes === 1 ? "1 minute ago" : `${diffMinutes} minutes ago`;
  }

  if (diffHours < 24) {
    return diffHours === 1 ? "1 hour ago" : `${diffHours} hours ago`;
  }

  if (diffDays === 1) {
    return "yesterday";
  }

  return `${diffDays} days ago`;
}

/**
 * Check if a date falls on the current calendar day
 * @param date - The date to check
 * @returns true if the date is today (same year, month, and day)
 */
export function isToday(date: Date): boolean {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return false;
  }

  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}

/**
 * Get the start of day (midnight) for a given date
 * @param date - The date to process
 * @returns A new Date object set to midnight (00:00:00.000) of the given date
 */
export function startOfDay(date: Date): Date {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return new Date(NaN);
  }

  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}
