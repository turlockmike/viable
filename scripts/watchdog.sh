#!/usr/bin/env bash
# Watchdog — Algedonic Channel (Pain/Pleasure Signals)
# Runs on cron. Checks for system health issues.
# Bypasses normal management flow — alerts human (S5) directly.

set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
TASKS_DIR="$PROJECT_DIR/vsm/tasks"
INBOX_DIR="$PROJECT_DIR/vsm/inbox"
LOG_FILE="$PROJECT_DIR/vsm/workspace/watchdog.log"

# Thresholds
STALE_TASK_MINUTES=60      # Task in_progress for over 1 hour = pain signal
STALE_INBOX_MINUTES=30     # Inbox item unprocessed for 30 min = pain signal
MAX_PENDING_TASKS=10       # More than 10 pending tasks = pain signal

timestamp() {
    date -u +"%Y-%m-%dT%H:%M:%SZ"
}

log() {
    echo "[$(timestamp)] $1" | tee -a "$LOG_FILE"
}

alert() {
    local severity="$1"
    local message="$2"
    log "ALERT [$severity]: $message"
    # Future: send email, desktop notification, etc.
    # For now, log to stderr so cron captures it
    echo "WATCHDOG ALERT [$severity]: $message" >&2
}

# Check for stale tasks (in_progress too long)
check_stale_tasks() {
    if [ ! -d "$TASKS_DIR" ]; then return; fi

    local now
    now=$(date +%s)

    shopt -s nullglob
    for task_file in "$TASKS_DIR"/*.md; do
        [ -f "$task_file" ] || continue

        # Check if file contains "status: in_progress"
        if grep -q "status: in_progress" "$task_file" 2>/dev/null; then
            local modified
            modified=$(stat -c %Y "$task_file" 2>/dev/null || stat -f %m "$task_file" 2>/dev/null)
            local age_minutes=$(( (now - modified) / 60 ))

            if [ "$age_minutes" -gt "$STALE_TASK_MINUTES" ]; then
                alert "PAIN" "Task $(basename "$task_file") stuck in_progress for ${age_minutes}m (threshold: ${STALE_TASK_MINUTES}m)"
            fi
        fi
    done
    shopt -u nullglob
}

# Check for unprocessed inbox items
check_stale_inbox() {
    if [ ! -d "$INBOX_DIR" ]; then return; fi

    local now
    now=$(date +%s)

    shopt -s nullglob
    for inbox_file in "$INBOX_DIR"/*.md; do
        [ -f "$inbox_file" ] || continue
        [ "$(basename "$inbox_file")" = ".gitkeep" ] && continue

        local modified
        modified=$(stat -c %Y "$inbox_file" 2>/dev/null || stat -f %m "$inbox_file" 2>/dev/null)
        local age_minutes=$(( (now - modified) / 60 ))

        if [ "$age_minutes" -gt "$STALE_INBOX_MINUTES" ]; then
            alert "PAIN" "Inbox item $(basename "$inbox_file") unprocessed for ${age_minutes}m (threshold: ${STALE_INBOX_MINUTES}m)"
        fi
    done
    shopt -u nullglob
}

# Check task queue depth
check_queue_depth() {
    if [ ! -d "$TASKS_DIR" ]; then return; fi

    local pending_count=0
    shopt -s nullglob
    for task_file in "$TASKS_DIR"/*.md; do
        [ -f "$task_file" ] || continue
        if grep -q "status: pending" "$task_file" 2>/dev/null; then
            pending_count=$((pending_count + 1))
        fi
    done
    shopt -u nullglob

    if [ "$pending_count" -gt "$MAX_PENDING_TASKS" ]; then
        alert "PAIN" "Task queue depth: $pending_count pending (threshold: $MAX_PENDING_TASKS)"
    fi
}

# Report system health summary
health_summary() {
    local inbox_count=0
    local pending_count=0
    local in_progress_count=0
    local done_count=0

    shopt -s nullglob
    for f in "$INBOX_DIR"/*.md; do
        [ -f "$f" ] && [ "$(basename "$f")" != ".gitkeep" ] && inbox_count=$((inbox_count + 1))
    done

    for f in "$TASKS_DIR"/*.md; do
        [ -f "$f" ] || continue
        if grep -q "status: pending" "$f" 2>/dev/null; then
            pending_count=$((pending_count + 1))
        elif grep -q "status: in_progress" "$f" 2>/dev/null; then
            in_progress_count=$((in_progress_count + 1))
        elif grep -q "status: done" "$f" 2>/dev/null; then
            done_count=$((done_count + 1))
        fi
    done
    shopt -u nullglob

    log "HEALTH: inbox=$inbox_count pending=$pending_count in_progress=$in_progress_count done=$done_count"
}

# Main
log "Watchdog check starting"
check_stale_tasks
check_stale_inbox
check_queue_depth
health_summary
log "Watchdog check complete"
