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
    local found_tests=false

    # Find all directories with package.json containing a test script
    while IFS= read -r -d '' pkg; do
        local pkg_dir
        pkg_dir="$(dirname "$pkg")"
        if grep -q '"test"' "$pkg" 2>/dev/null; then
            found_tests=true
            cd "$pkg_dir"
            if ! npm test 2>&1; then
                report "FAIL" "tests-pass" "npm test failed in $pkg_dir"
                cd "$PROJECT_DIR"
                return
            fi
            cd "$PROJECT_DIR"
        fi
    done < <(find "$PROJECT_DIR" -name "package.json" -not -path "*/node_modules/*" -not -path "*/.git/*" -print0)

    # Check for Python test runners
    if [ -f "$PROJECT_DIR/pyproject.toml" ] || [ -f "$PROJECT_DIR/setup.py" ]; then
        if command -v pytest &>/dev/null; then
            found_tests=true
            cd "$PROJECT_DIR"
            if ! pytest 2>&1; then
                report "FAIL" "tests-pass" "pytest failed"
                return
            fi
        fi
    fi

    if [ "$found_tests" = true ]; then
        report "PASS" "tests-pass" ""
    else
        report "PASS" "tests-pass" ""  # No test runners found, not a failure
    fi
}

# Check 3: Lint check
check_lint() {
    while IFS= read -r -d '' pkg; do
        local pkg_dir
        pkg_dir="$(dirname "$pkg")"
        if grep -q '"lint"' "$pkg" 2>/dev/null; then
            cd "$pkg_dir"
            if ! npm run lint 2>&1; then
                report "FAIL" "lint" "npm run lint failed in $pkg_dir"
                cd "$PROJECT_DIR"
                return
            fi
            cd "$PROJECT_DIR"
        fi
    done < <(find "$PROJECT_DIR" -name "package.json" -not -path "*/node_modules/*" -not -path "*/.git/*" -print0)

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
