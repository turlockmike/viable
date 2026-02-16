---
id: "0005"
title: "Create task type definitions"
status: done
assigned: carmack
priority: medium
created_by: grove
request: req-005-task-types
---

## Task

Create TypeScript type definitions for the VSM task system. These will be used by the dashboard to display task status. Include a parser function for task markdown frontmatter.

## Requirements

- Create `app/src/task.ts` with the following exported types:
  - `TaskStatus` — union type: `"pending" | "in_progress" | "done" | "failed" | "escalated"`
  - `TaskPriority` — union type: `"high" | "medium" | "low"`
  - `AgentName` — union type: `"carmack" | "grove" | "feynman" | "dijkstra"`
  - `Task` — interface with fields:
    - `id: string`
    - `title: string`
    - `status: TaskStatus`
    - `assigned: AgentName`
    - `priority: TaskPriority`
    - `createdBy: string`
    - `description: string`
    - `summary?: string` (optional)
  - `TaskMetrics` — interface with fields:
    - `pending: number`
    - `inProgress: number`
    - `done: number`
    - `failed: number`
    - `total: number`
    - `completionPct: number`
    - `reworkPct: number`
- Create a `parseTaskFrontmatter(content: string): Task` function that:
  - Parses the YAML frontmatter block (between `---` delimiters) from task markdown files
  - **Do NOT use any external YAML parsing library** — write a simple parser that handles flat key-value pairs
  - Extracts `id`, `title`, `status`, `assigned`, `priority`, `created_by` from frontmatter
  - Extracts `description` from the markdown body (everything after frontmatter)
  - Extracts `summary` from the `## Summary` section if present (optional)
  - Maps `created_by` (snake_case in frontmatter) to `createdBy` (camelCase in interface)
  - Strips quotes from values (frontmatter values may be quoted or unquoted)
  - Throws an error if required frontmatter fields are missing
- Create tests in `app/src/__tests__/task.test.ts`
- Tests must cover:
  - Parsing a complete task with all fields including summary
  - Parsing a task without a summary section
  - Parsing frontmatter with quoted and unquoted values
  - Error when required fields are missing
  - Error when content has no frontmatter delimiters
  - Type validation (invalid status, priority, or agent name)

## Files to Read
- `app/tsconfig.json` — project config
- `app/package.json` — dependencies and scripts
- `app/src/math.ts` — reference for module style
- `app/src/__tests__/math.test.ts` — reference for test style
- `vsm/tasks/0001-hello-world.md` — example of a task file to parse
- `vsm/tasks/0002-math-utils.md` — another example of a task file to parse

## Files to Create/Modify
- `app/src/task.ts` — types and parser
- `app/src/__tests__/task.test.ts` — tests

## Done When
- `npm test` passes from the `app/` directory
- All types are exported and importable
- `parseTaskFrontmatter` correctly parses both example task files (0001, 0002)
- No external YAML parsing dependencies added
- All test cases listed above pass

## Summary

Created the VSM task system type definitions in `app/src/task.ts` with five exported types (`TaskStatus`, `TaskPriority`, `AgentName`, `Task`, `TaskMetrics`) and a `parseTaskFrontmatter()` function. The parser is hand-rolled (no external YAML dependencies) and handles flat key-value frontmatter with quote stripping, `created_by` to `createdBy` mapping, enum validation for status/priority/agent, optional `## Summary` section extraction, and descriptive error messages for missing or invalid fields. Comprehensive test suite with 20 test cases covers all required scenarios. All 85 tests pass (20 new + 65 existing). Dijkstra S2 validation: PASS (all 5 checks). Feynman S3* audit: PASS (no findings, 0 rework cycles).
