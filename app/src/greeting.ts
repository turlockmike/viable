/**
 * Greet a user by name
 * @param name - The name of the person to greet
 * @returns A greeting message
 */
export function greet(name: string): string {
  const trimmedName = name.trim();

  if (trimmedName === "") {
    return "Hello, World! Welcome to Viable.";
  }

  return `Hello, ${trimmedName}! Welcome to Viable.`;
}
