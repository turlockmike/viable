# Viable

An autonomous software development system based on [Stafford Beer's Viable System Model](https://en.wikipedia.org/wiki/Viable_system_model). Agents manage development through structured conflict — each optimizes for a single objective, and productive tension between them generates intelligence.

## How It Works

Six specialized agents map to Beer's five systems:

| Agent | System | Optimizes For | Role |
|-------|--------|---------------|------|
| **Carmack** | S1 (Operations) | Completion | Writes code and tests |
| **Dijkstra** | S2 (Coordination) | Stability | Validates structural correctness |
| **Grove** | S3 (Management) | Efficiency | Triages requests, decomposes tasks |
| **Feynman** | S3* (Audit) | Truth | Semantic code review (read-only) |
| **Kay** | S4 (Intelligence) | Novelty | Environmental scanning, proposals |
| **Beer** | S5 (Identity) | Alignment | Constitutional guardian |

## Using as a Template

This repo is designed to be cloned and adapted:

1. Clone the repo
2. Edit `CLAUDE.md` (your constitution — identity, principles, rules)
3. Edit `ARCHITECTURE.md` (your system map)
4. Delete `app/` and build your own application
5. The agents and communication protocol remain — they'll build whatever you define

## Structure

```
.claude/agents/    — Agent definitions (the VSM agents)
.claude/settings.json — Hooks and permissions
CLAUDE.md          — Constitution (System 5 policy)
ARCHITECTURE.md    — VSM system map and status
vsm/inbox/         — Incoming requests
vsm/tasks/         — Work items
vsm/workspace/     — Per-agent private workspaces
scripts/           — Plumbing (watchdog, metrics, validation)
app/               — Your application (built by the agents)
```

## License

MIT
