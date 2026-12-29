#!/usr/bin/env bash
# ============================================
# Checks that a site runs the expected commit and that its pages render
# ============================================
#
# A broken build still answers 200 with an empty page, so this opens the
# pages in headless Chrome and looks at what React rendered.
#
# Usage: check-site.sh <site url> <commit> "<path> <path>..."
#        An empty commit skips the commit check.
#
# CHROME      browser to use (default: google-chrome)
# CHROME_ARGS extra browser flags, for example --no-sandbox when root
#
# ============================================

set -uo pipefail

URL=$1
COMMIT=$2
read -ra PAGES <<<"$3"

ATTEMPTS=3
LOG=$(mktemp)
trap 'rm -f "$LOG"' EXIT

live_commit() {
  curl -fsSL --max-time 10 "$URL/version.json?t=$(date +%s)" 2>/dev/null | jq -r '.commit' 2>/dev/null
}

# Prints why the page is bad, or nothing when it is fine
problem_with() {
  local html
  if ! curl -fsSL --max-time 20 -o /dev/null "$1" 2>"$LOG"; then
    cat "$LOG"
    return
  fi

  # shellcheck disable=SC2086
  html=$(timeout 60 "${CHROME:-google-chrome}" --headless=new --disable-gpu ${CHROME_ARGS:-} \
    --virtual-time-budget=15000 --enable-logging=stderr --dump-dom "$1" 2>"$LOG")

  if ! grep -q '<div id="root"><' <<<"$html" || ! grep -q '<h1' <<<"$html"; then
    echo "nothing rendered"
  elif grep -q 'Something went wrong</h1>' <<<"$html"; then
    echo "shows the error page"
  elif grep -q '>404</h1>' <<<"$html"; then
    echo "shows the 404 page"
  fi
}

if [ -n "$COMMIT" ]; then
  # The new container can take a moment to answer
  for _ in {1..20}; do
    FOUND=$(live_commit)
    [ "$FOUND" = "$COMMIT" ] && break
    sleep 3
  done
  if [ "$FOUND" != "$COMMIT" ]; then
    echo "FAILED $URL runs commit '${FOUND:-unknown}', expected $COMMIT"
    exit 1
  fi
  echo "ok     $URL runs commit ${COMMIT:0:7}"
fi

FAILED=0
for PAGE in "${PAGES[@]}"; do
  for ((TRY = 1; TRY <= ATTEMPTS; TRY++)); do
    PROBLEM=$(problem_with "$URL$PAGE")
    [ -z "$PROBLEM" ] && break
    sleep 3
  done
  if [ -z "$PROBLEM" ]; then
    echo "ok     $URL$PAGE"
  else
    echo "FAILED $URL$PAGE: $PROBLEM"
    grep 'CONSOLE' "$LOG" | tail -n 10
    FAILED=1
  fi
done
exit $FAILED
