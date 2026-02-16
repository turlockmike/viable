#!/usr/bin/env bash
# Dijkstra — System 2 (Coordination/Stability)
# Structural validation of code changes. Not an LLM — pure programmatic checks.
# Exit 0 = PASS, Exit 1 = FAIL (with details on stderr)
#
# Usage: ./scripts/dijkstra.sh [branch-or-path]
# If no argument, validates the current working tree.

set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
RESULTS=""
PASS=true

report() {
    local status="$1"
    local check="$2"
    local detail="$3"

    if [ "$status" = "FAIL" ]; then
        PASS=false
        RESULTS="${RESULTS}FAIL: ${check} — ${detail}\n"
        echo "FAIL: ${check} — ${detail}" >&2
    else
        RESULTS="${RESULTS}PASS: ${check}\n"
    fi
}

# Check 1: Do tests exist?
check_tests_exist() {
    cd "$PROJECT_DIR"

    # Look for test files (common patterns)
    local test_count=0
    for pattern in "**/*.test.*" "**/*.spec.*" "**/test_*.py" "**/*_test.go" "**/tests/**"; do
        test_count=$((test_count + $(find . -path "./.git" -prune -o -path "./node_modules" -prune -o -name "$(basename "$pattern")" -print 2>/dev/null | wc -l)))
    done

    if [ "$test_count" -eq 0 ]; then
        # Only fail if there's actual application code (not just config)
        local src_count
        src_count=$(find . -path "./.git" -prune -o -path "./node_modules" -prune -o \( -name "*.ts" -o -name "*.js" -o -name "*.py" -o -name "*.go" \) -print 2>/dev/null | grep -v -E "(config|\.d\.ts)" | wc -l)
        if [ "$src_count" -gt 0 ]; then
            report "FAIL" "tests-exist" "Found $src_count source files but no test files"
            return
        fi
    fi
    report "PASS" "tests-exist" ""
}

# Check 2: Do tests pass?
check_tests_pass() {
    cd "$PROJECT_DIR"

    if [ -f "package.json" ]; then
        if grep -q '"test"' package.json 2>/dev/null; then
            if ! npm test 2>&1; then
                report "FAIL" "tests-pass" "npm test failed"
                return
            fi
        fi
    elif [ -f "pyproject.toml" ] || [ -f "setup.py" ]; then
        if command -v pytest &>/dev/null; then
            if ! pytest 2>&1; then
                report "FAIL" "tests-pass" "pytest failed"
                return
            fi
        fi
    fi
    report "PASS" "tests-pass" ""
}

# Check 3: Lint check
check_lint() {
    cd "$PROJECT_DIR"

    if [ -f "package.json" ]; then
        if grep -q '"lint"' package.json 2>/dev/null; then
            if ! npm run lint 2>&1; then
                report "FAIL" "lint" "npm run lint failed"
                return
            fi
        fi
    fi
    report "PASS" "lint" ""
}

# Check 4: No merge conflicts
check_merge_conflicts() {
    cd "$PROJECT_DIR"

    local conflicts
    conflicts=$(grep -rn "^<<<<<<< " --include="*.ts" --include="*.js" --include="*.py" --include="*.go" --include="*.md" . 2>/dev/null || true)

    if [ -n "$conflicts" ]; then
        report "FAIL" "merge-conflicts" "Found conflict markers: $conflicts"
        return
    fi
    report "PASS" "merge-conflicts" ""
}

# Check 5: No secrets
check_no_secrets() {
    cd "$PROJECT_DIR"

    # Check for common secret patterns in tracked files
    local secrets
    secrets=$(git diff --cached --diff-filter=ACM -S "API_KEY\|SECRET\|PASSWORD\|TOKEN" -- '*.ts' '*.js' '*.py' '*.json' 2>/dev/null | head -5 || true)

    if [ -n "$secrets" ]; then
        report "FAIL" "no-secrets" "Possible secrets detected in staged changes"
        return
    fi
    report "PASS" "no-secrets" ""
}

# Run all checks
echo "Dijkstra (S2) — Structural Validation"
echo "======================================"

check_tests_exist
check_tests_pass
check_lint
check_merge_conflicts
check_no_secrets

echo ""
echo -e "$RESULTS"

if [ "$PASS" = true ]; then
    echo "VERDICT: PASS"
    exit 0
else
    echo "VERDICT: FAIL"
    exit 1
fi
