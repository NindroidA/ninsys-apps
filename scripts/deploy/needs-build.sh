#!/usr/bin/env bash
# ============================================
# Decides whether an app has to be rebuilt and deployed
# ============================================
#
# Compares the commit that is live (the site's /version.json) with the
# checked-out one, looking only at files that end up in that app's image.
#
# Prints "true" or "false", and the reason on stderr. Anything it can't
# work out counts as changed: a problem here causes a needless deploy,
# never a skipped one.
#
# Usage: needs-build.sh <app> <site url>
#
# ============================================

set -uo pipefail

APP=$1
URL=$2

answer() {
  echo "$APP: $2" >&2
  echo "$1"
  exit 0
}

cd "$(git rev-parse --show-toplevel)" || answer true "not in a git checkout, building"

LIVE=$(curl -fsSL --max-time 20 --retry 2 "$URL/version.json?t=$(date +%s)" | jq -r '.commit' 2>/dev/null)
[[ "$LIVE" =~ ^[0-9a-f]{40}$ ]] || answer true "$URL doesn't say which commit is live, building"

# CI checks out a single commit, so the live one usually has to be fetched
git cat-file -e "$LIVE^{commit}" 2>/dev/null ||
  git fetch --quiet --depth=1 origin "$LIVE" ||
  answer true "live commit $LIVE isn't in the repository, building"

# bun.lock is shared, so a dependency update rebuilds both apps
git diff --quiet "$LIVE" HEAD -- \
  "apps/$APP" packages/ui \
  package.json bun.lock turbo.json tsconfig.json .dockerignore \
  .github/workflows/deploy.yml \
  ":(exclude)apps/$APP/tests" ':(exclude)*.md'

case $? in
  0) answer false "nothing changed since ${LIVE:0:7}, which is live" ;;
  1) answer true "changed since ${LIVE:0:7}, which is live" ;;
  *) answer true "couldn't compare with ${LIVE:0:7}, building" ;;
esac
