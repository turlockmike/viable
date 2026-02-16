#!/usr/bin/env bash
# Metrics — Computed Performance Indicators
# Outputs JSON with agent metrics. Not self-reported — computed from artifacts.

set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
TASKS_DIR="$PROJECT_DIR/vsm/tasks"

# Count tasks by status
count_tasks() {
    local status="$1"
    local count=0
    shopt -s nullglob
    for f in "$TASKS_DIR"/*.md; do
        [ -f "$f" ] || continue
        if grep -q "status: $status" "$f" 2>/dev/null; then
            count=$((count + 1))
        fi
    done
    echo "$count"
}

# Count total rework cycles (tasks that went back to in_progress after review)
count_reworks() {
    local count=0
    shopt -s nullglob
    for f in "$TASKS_DIR"/*.md; do
        [ -f "$f" ] || continue
        if grep -q "rework:" "$f" 2>/dev/null; then
            local rework_count
            rework_count=$(grep "rework:" "$f" | head -1 | grep -o '[0-9]*')
            count=$((count + rework_count))
        fi
    done
    echo "$count"
}

pending=$(count_tasks "pending")
in_progress=$(count_tasks "in_progress")
done_count=$(count_tasks "done")
failed=$(count_tasks "failed")
total=$((pending + in_progress + done_count + failed))
reworks=$(count_reworks)

# Completion rate
if [ "$total" -gt 0 ]; then
    completion_rate=$(echo "scale=2; $done_count * 100 / $total" | bc 2>/dev/null || echo "N/A")
else
    completion_rate="N/A"
fi

# Rework rate
if [ "$done_count" -gt 0 ]; then
    rework_rate=$(echo "scale=2; $reworks * 100 / $done_count" | bc 2>/dev/null || echo "N/A")
else
    rework_rate="N/A"
fi

cat <<EOF
{
  "timestamp": "$(date -u +"%Y-%m-%dT%H:%M:%SZ")",
  "tasks": {
    "pending": $pending,
    "in_progress": $in_progress,
    "done": $done_count,
    "failed": $failed,
    "total": $total
  },
  "rates": {
    "completion_pct": "$completion_rate",
    "rework_pct": "$rework_rate"
  },
  "rework_cycles_total": $reworks
}
EOF
