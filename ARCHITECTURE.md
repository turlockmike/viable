# Architecture — Viable System Model Mapping

This document maps the five systems of Stafford Beer's Viable System Model to this repository's implementation. All five systems are documented here even when not yet implemented — this is the roadmap.

## The Five Systems

### System 1 — Operations (The Doing)
**Agent**: Carmack (Sonnet)
**Status**: v1
**Function**: Autonomous operational units that produce value. Takes well-scoped tasks and delivers working code with tests.
**Optimization target**: Completion (tasks done, tests passing, time-to-complete)
**Scaling path**: Add specialized S1 units (e.g., frontend, backend, infrastructure) when task volume exceeds single-agent capacity. S3 can escalate complex tasks to Opus-tier execution.

### System 2 — Coordination (The Stabilizer)
**Agent**: Dijkstra (bash script in v1)
**Status**: v1 (programmatic)
**Function**: Anti-oscillation. Prevents S1 units from interfering with each other. Validates structural correctness — tests pass, lint clean, no merge conflicts.
**Optimization target**: Stability (false positive rate, false negative rate)
**Scaling path**: Upgrade to Sonnet LLM agent when multiple S1 units create semantic coordination needs (resource conflicts, dependency management, shared state).

### System 3 — Management (The Optimizer)
**Agent**: Grove (Opus)
**Status**: v1
**Function**: Inside-and-now. Triages incoming requests, decomposes into tasks, allocates resources, tracks throughput. Pushes back on S4 when proposals are too costly.
**Optimization target**: Efficiency (S1 rework rate, inbox-to-completion time)
**Scaling path**: Split into multiple S3 functions if bottleneck develops (e.g., separate triage from orchestration).

### System 3* — Audit (The Truth Channel)
**Agent**: Feynman (Opus, read-only)
**Status**: v1
**Function**: Sporadic, targeted audit of S1 output. Bypasses S3's reporting to verify ground truth. Semantic code review — does the implementation match the requirement?
**Optimization target**: Truth (flaws found per review, severity distribution)
**Scaling path**: Add domain-specific auditors (security, performance, accessibility) as the codebase grows.

### System 4 — Intelligence (The Futurist)
**Agent**: Human (v1), Kay/Opus (future)
**Status**: Stub — human fills this role
**Function**: Outside-and-then. Scans the environment — user feedback, technology trends, competitor analysis. Proposes features and strategic direction. Challenges S3 when priorities are short-sighted.
**Optimization target**: Novelty (proposals adopted, features that drive adoption)
**Scaling path**: Add Kay (Opus) agent with WebSearch/WebFetch when the system can reliably complete basic task cycles. S4 must have Write access to proposals directory.

### System 5 — Identity (The Constitution)
**Agent**: CLAUDE.md + Human
**Status**: v1 (declarative, not generative)
**Function**: Ultimate authority. Defines identity, resolves S3↔S4 conflicts, maintains the constitution. Policy is declarative — hard constraints, not LLM philosophizing.
**Optimization target**: Alignment (constitutional violations detected, conflict resolution quality)
**Scaling path**: Add Beer (Opus) agent for autonomous identity maintenance when the system demonstrates consistent alignment over 50+ cycles.

## Interaction Channels

```
S5 (CLAUDE.md + Human)
 │
 ├── Resolves S3↔S4 conflicts
 │
 ├── S4 (Human/Kay) ←──── environment
 │     │
 │     └── proposes → S3
 │
 └── S3 (Grove) ←──── metrics, audit findings
       │
       ├── creates tasks → S1 (Carmack)
       │                      │
       │                      └── code → S2 (Dijkstra) → S3* (Feynman)
       │
       ├── reads ← S3* audit findings
       │
       └── Algedonic ← watchdog.sh → Human (bypasses all)
```

## Event Loop

```
inbox/ → [cron/hook] → Grove → tasks/ → Carmack → [hook] → Dijkstra → [hook] → Feynman → merge/rework
                                                                                              │
watchdog.sh → [cron] → checks stuck agents, stale tasks → alerts human                       │
                                                                                              │
                                                                    rework (max 3) ←──────────┘
```

## Current Status

- [x] Repository structure
- [x] Constitution (CLAUDE.md)
- [x] Architecture documentation (this file)
- [ ] Event loop + watchdog
- [ ] S1 (Carmack) agent
- [ ] S2 (Dijkstra) script
- [ ] S3 (Grove) agent
- [ ] S3* (Feynman) agent
- [ ] Integration test
- [ ] 20-cycle burn-in
- [ ] S4 (Kay) agent
- [ ] S5 (Beer) agent
