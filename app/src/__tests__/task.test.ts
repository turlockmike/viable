import { describe, it, expect } from 'vitest';
import { parseTaskFrontmatter } from '../task';
import type { Task, TaskStatus, TaskPriority, AgentName, TaskMetrics } from '../task';

describe('parseTaskFrontmatter', () => {
  it('should parse a complete task with all fields including summary', () => {
    const content = `---
id: "0001"
title: "Create a greeting module"
status: done
assigned: carmack
priority: medium
created_by: human
---

## Task

Create a simple greeting module.

## Summary

Created the greeting module with the greet() function.`;

    const task = parseTaskFrontmatter(content);

    expect(task.id).toBe('0001');
    expect(task.title).toBe('Create a greeting module');
    expect(task.status).toBe('done');
    expect(task.assigned).toBe('carmack');
    expect(task.priority).toBe('medium');
    expect(task.createdBy).toBe('human');
    expect(task.description).toContain('Create a simple greeting module.');
    expect(task.summary).toBe('Created the greeting module with the greet() function.');
  });

  it('should parse a task without a summary section', () => {
    const content = `---
id: "0002"
title: "Add math utils"
status: pending
assigned: carmack
priority: high
created_by: grove
---

## Task

Create math utilities.`;

    const task = parseTaskFrontmatter(content);

    expect(task.id).toBe('0002');
    expect(task.title).toBe('Add math utils');
    expect(task.status).toBe('pending');
    expect(task.priority).toBe('high');
    expect(task.createdBy).toBe('grove');
    expect(task.summary).toBeUndefined();
  });

  it('should handle quoted and unquoted frontmatter values', () => {
    const content = `---
id: "0003"
title: 'Single quoted title'
status: in_progress
assigned: grove
priority: low
created_by: "human"
---

Body text.`;

    const task = parseTaskFrontmatter(content);

    expect(task.id).toBe('0003');
    expect(task.title).toBe('Single quoted title');
    expect(task.createdBy).toBe('human');
    expect(task.priority).toBe('low');
    expect(task.status).toBe('in_progress');
  });

  it('should handle unquoted values without quotes', () => {
    const content = `---
id: 0004
title: Unquoted title
status: failed
assigned: feynman
priority: medium
created_by: grove
---

Some description.`;

    const task = parseTaskFrontmatter(content);

    expect(task.id).toBe('0004');
    expect(task.title).toBe('Unquoted title');
    expect(task.status).toBe('failed');
    expect(task.assigned).toBe('feynman');
  });

  it('should throw an error when required fields are missing', () => {
    const content = `---
id: "0005"
title: "Incomplete task"
---

Missing fields.`;

    expect(() => parseTaskFrontmatter(content)).toThrow('Missing required frontmatter field');
  });

  it('should throw when status is missing', () => {
    const content = `---
id: "0005"
title: "No status"
assigned: carmack
priority: medium
created_by: grove
---

Body.`;

    expect(() => parseTaskFrontmatter(content)).toThrow('Missing required frontmatter field: status');
  });

  it('should throw an error when content has no frontmatter delimiters', () => {
    const content = `Just some markdown without frontmatter.

## Heading

Some text.`;

    expect(() => parseTaskFrontmatter(content)).toThrow('No frontmatter found');
  });

  it('should throw an error when only one delimiter is present', () => {
    const content = `---
id: "0005"
title: "Missing closing delimiter"
status: pending
assigned: carmack
priority: medium
created_by: grove

Body text without closing delimiter.`;

    expect(() => parseTaskFrontmatter(content)).toThrow('No frontmatter found');
  });

  it('should throw for invalid status value', () => {
    const content = `---
id: "0006"
title: "Bad status"
status: completed
assigned: carmack
priority: medium
created_by: grove
---

Body.`;

    expect(() => parseTaskFrontmatter(content)).toThrow('Invalid status: "completed"');
  });

  it('should throw for invalid priority value', () => {
    const content = `---
id: "0007"
title: "Bad priority"
status: pending
assigned: carmack
priority: urgent
created_by: grove
---

Body.`;

    expect(() => parseTaskFrontmatter(content)).toThrow('Invalid priority: "urgent"');
  });

  it('should throw for invalid agent name', () => {
    const content = `---
id: "0008"
title: "Bad agent"
status: pending
assigned: unknown_agent
priority: medium
created_by: grove
---

Body.`;

    expect(() => parseTaskFrontmatter(content)).toThrow('Invalid agent name: "unknown_agent"');
  });

  it('should map created_by (snake_case) to createdBy (camelCase)', () => {
    const content = `---
id: "0009"
title: "Mapping test"
status: pending
assigned: carmack
priority: medium
created_by: human
---

Body.`;

    const task = parseTaskFrontmatter(content);

    // The interface uses camelCase
    expect(task.createdBy).toBe('human');
    // The key 'created_by' should not appear as a direct property
    expect((task as unknown as Record<string, unknown>)['created_by']).toBeUndefined();
  });

  it('should handle empty lines and comments in frontmatter', () => {
    const content = `---
id: "0010"
title: "With empty lines"

status: done
assigned: dijkstra
priority: low
created_by: grove
---

Body text here.`;

    const task = parseTaskFrontmatter(content);

    expect(task.id).toBe('0010');
    expect(task.status).toBe('done');
    expect(task.assigned).toBe('dijkstra');
  });

  it('should extract summary that is followed by other sections', () => {
    const content = `---
id: "0011"
title: "Summary with more sections"
status: done
assigned: carmack
priority: medium
created_by: grove
---

## Task

Do something.

## Summary

This is the summary text.

## Notes

These are notes that should not be in the summary.`;

    const task = parseTaskFrontmatter(content);

    expect(task.summary).toBe('This is the summary text.');
    expect(task.summary).not.toContain('Notes');
  });

  it('should handle all valid status values', () => {
    const statuses: TaskStatus[] = ['pending', 'in_progress', 'done', 'failed', 'escalated'];
    for (const status of statuses) {
      const content = `---
id: "0012"
title: "Status test"
status: ${status}
assigned: carmack
priority: medium
created_by: grove
---

Body.`;

      const task = parseTaskFrontmatter(content);
      expect(task.status).toBe(status);
    }
  });

  it('should handle all valid priority values', () => {
    const priorities: TaskPriority[] = ['high', 'medium', 'low'];
    for (const priority of priorities) {
      const content = `---
id: "0013"
title: "Priority test"
status: pending
assigned: carmack
priority: ${priority}
created_by: grove
---

Body.`;

      const task = parseTaskFrontmatter(content);
      expect(task.priority).toBe(priority);
    }
  });

  it('should handle all valid agent names', () => {
    const agents: AgentName[] = ['carmack', 'grove', 'feynman', 'dijkstra'];
    for (const agent of agents) {
      const content = `---
id: "0014"
title: "Agent test"
status: pending
assigned: ${agent}
priority: medium
created_by: grove
---

Body.`;

      const task = parseTaskFrontmatter(content);
      expect(task.assigned).toBe(agent);
    }
  });
});

describe('type exports', () => {
  it('should export Task interface with correct shape', () => {
    const task: Task = {
      id: '0001',
      title: 'Test',
      status: 'pending',
      assigned: 'carmack',
      priority: 'medium',
      createdBy: 'grove',
      description: 'A task',
    };

    expect(task.id).toBe('0001');
    expect(task.summary).toBeUndefined();
  });

  it('should export Task interface with optional summary', () => {
    const task: Task = {
      id: '0001',
      title: 'Test',
      status: 'done',
      assigned: 'carmack',
      priority: 'high',
      createdBy: 'grove',
      description: 'A task',
      summary: 'Completed the task.',
    };

    expect(task.summary).toBe('Completed the task.');
  });

  it('should export TaskMetrics interface with correct shape', () => {
    const metrics: TaskMetrics = {
      pending: 2,
      inProgress: 1,
      done: 5,
      failed: 1,
      total: 9,
      completionPct: 55.6,
      reworkPct: 11.1,
    };

    expect(metrics.total).toBe(9);
    expect(metrics.completionPct).toBe(55.6);
  });
});
