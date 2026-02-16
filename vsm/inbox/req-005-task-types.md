# Request: Task Type Definitions

**STATUS: PROCESSED** -- Task 0005 created and completed. See `vsm/tasks/0005-task-types.md`.

Create TypeScript type definitions for the VSM task system. These will be used by the dashboard to display task status.

Types needed:
- `TaskStatus` — union type: "pending" | "in_progress" | "done" | "failed" | "escalated"
- `TaskPriority` — union type: "high" | "medium" | "low"
- `Task` — interface with: id, title, status, assigned, priority, createdBy, description, summary (optional)
- `TaskMetrics` — interface with: pending, inProgress, done, failed, total, completionPct, reworkPct
- `AgentName` — union type: "carmack" | "grove" | "feynman" | "dijkstra"

Include a `parseTaskFrontmatter(content: string): Task` function that parses the YAML frontmatter from task markdown files.
