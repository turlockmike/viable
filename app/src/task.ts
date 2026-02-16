/**
 * VSM Task System Type Definitions
 *
 * Types and parser for the task management system used by the developer dashboard.
 */

/** Possible states a task can be in */
export type TaskStatus = "pending" | "in_progress" | "done" | "failed" | "escalated";

/** Priority levels for tasks */
export type TaskPriority = "high" | "medium" | "low";

/** Known agent names in the VSM system */
export type AgentName = "carmack" | "grove" | "feynman" | "dijkstra";

/** A task in the VSM system */
export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  assigned: AgentName;
  priority: TaskPriority;
  createdBy: string;
  description: string;
  summary?: string;
}

/** Aggregate metrics across all tasks */
export interface TaskMetrics {
  pending: number;
  inProgress: number;
  done: number;
  failed: number;
  total: number;
  completionPct: number;
  reworkPct: number;
}

const VALID_STATUSES: readonly string[] = ["pending", "in_progress", "done", "failed", "escalated"];
const VALID_PRIORITIES: readonly string[] = ["high", "medium", "low"];
const VALID_AGENTS: readonly string[] = ["carmack", "grove", "feynman", "dijkstra"];

/**
 * Strip surrounding quotes (single or double) from a string value.
 */
function stripQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

/**
 * Parse YAML frontmatter from a task markdown file into a Task object.
 *
 * Expects content in the format:
 * ```
 * ---
 * key: value
 * ---
 * body content here
 * ```
 *
 * @param content - Raw markdown content with YAML frontmatter
 * @returns A parsed Task object
 * @throws Error if frontmatter is missing, malformed, or required fields are absent
 */
export function parseTaskFrontmatter(content: string): Task {
  // Find frontmatter delimiters
  const lines = content.split("\n");

  let frontmatterStart = -1;
  let frontmatterEnd = -1;

  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim() === "---") {
      if (frontmatterStart === -1) {
        frontmatterStart = i;
      } else {
        frontmatterEnd = i;
        break;
      }
    }
  }

  if (frontmatterStart === -1 || frontmatterEnd === -1) {
    throw new Error("No frontmatter found: content must contain opening and closing --- delimiters");
  }

  // Parse key-value pairs from frontmatter
  const frontmatterLines = lines.slice(frontmatterStart + 1, frontmatterEnd);
  const fields: Record<string, string> = {};

  for (const line of frontmatterLines) {
    const trimmed = line.trim();
    if (trimmed === "" || trimmed.startsWith("#")) {
      continue;
    }

    const colonIndex = trimmed.indexOf(":");
    if (colonIndex === -1) {
      continue;
    }

    const key = trimmed.slice(0, colonIndex).trim();
    const value = stripQuotes(trimmed.slice(colonIndex + 1));
    fields[key] = value;
  }

  // Validate required fields
  const requiredFields = ["id", "title", "status", "assigned", "priority", "created_by"];
  for (const field of requiredFields) {
    if (!fields[field]) {
      throw new Error(`Missing required frontmatter field: ${field}`);
    }
  }

  // Validate enum values
  const status = fields["status"];
  if (!VALID_STATUSES.includes(status)) {
    throw new Error(
      `Invalid status: "${status}". Must be one of: ${VALID_STATUSES.join(", ")}`
    );
  }

  const priority = fields["priority"];
  if (!VALID_PRIORITIES.includes(priority)) {
    throw new Error(
      `Invalid priority: "${priority}". Must be one of: ${VALID_PRIORITIES.join(", ")}`
    );
  }

  const assigned = fields["assigned"];
  if (!VALID_AGENTS.includes(assigned)) {
    throw new Error(
      `Invalid agent name: "${assigned}". Must be one of: ${VALID_AGENTS.join(", ")}`
    );
  }

  // Extract body (everything after frontmatter)
  const bodyLines = lines.slice(frontmatterEnd + 1);
  const body = bodyLines.join("\n").trim();

  // Extract summary from ## Summary section if present
  let summary: string | undefined;
  const summaryIndex = bodyLines.findIndex((line) => line.trim() === "## Summary");
  if (summaryIndex !== -1) {
    const summaryContentLines: string[] = [];
    for (let i = summaryIndex + 1; i < bodyLines.length; i++) {
      const line = bodyLines[i];
      // Stop at the next heading
      if (line.startsWith("## ")) {
        break;
      }
      summaryContentLines.push(line);
    }
    const summaryText = summaryContentLines.join("\n").trim();
    if (summaryText.length > 0) {
      summary = summaryText;
    }
  }

  const task: Task = {
    id: fields["id"],
    title: fields["title"],
    status: status as TaskStatus,
    assigned: assigned as AgentName,
    priority: priority as TaskPriority,
    createdBy: fields["created_by"],
    description: body,
    ...(summary !== undefined && { summary }),
  };

  return task;
}
