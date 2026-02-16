/**
 * Truncate a string to a maximum length
 * @param str - The string to truncate
 * @param maxLength - Maximum length of the returned string (including suffix)
 * @param suffix - String to append if truncated (default "...")
 * @returns The truncated string with suffix, or the original string if within maxLength
 */
export function truncate(str: string, maxLength: number, suffix: string = "..."): string {
  if (maxLength < 0) {
    return "";
  }

  if (str === "") {
    return "";
  }

  if (str.length <= maxLength) {
    return str;
  }

  if (maxLength <= suffix.length) {
    return suffix.slice(0, maxLength);
  }

  const truncatedLength = maxLength - suffix.length;
  return str.slice(0, truncatedLength) + suffix;
}

/**
 * Convert a string to a URL-friendly slug
 * @param str - The string to slugify
 * @returns A lowercase slug with hyphens instead of spaces and special characters
 */
export function slugify(str: string): string {
  if (str === "") {
    return "";
  }

  const slug = str
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s-]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return slug;
}

/**
 * Capitalize the first letter of each word
 * @param str - The string to capitalize
 * @returns A string with the first letter of each word capitalized
 */
export function capitalize(str: string): string {
  if (str === "") {
    return "";
  }

  return str.replace(/\S+/g, (word) => {
    return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
  });
}
