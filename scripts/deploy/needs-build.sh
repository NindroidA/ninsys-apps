#!/usr/bin/env bash
# ============================================
# Decides whether an app has to be rebuilt and deployed
# ============================================
#
# Compares the commit that is live (the site's /version.json) with the
# checked-out one, ignoring files that never end up in that app's image.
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

# Everything counts, so a new kind of build input can't be missed, except
# what never ends up in this app's image
IGNORE=(
  ":(exclude)apps/$APP/tests"
  ':(exclude)*.md' ':(exclude)*biome.json'
  ':(exclude).changeset' ':(exclude).github' ':(exclude)renovate.json' ':(exclude)scripts'
  ':(exclude)bun.lock' # compared below
)
for DIR in apps/*/; do
  [ "$DIR" = "apps/$APP/" ] || IGNORE+=(":(exclude)$DIR")
done

# The lockfile also holds each app's own version number. Without this, a
# release of one app would rebuild the other
dependencies() {
  git show "$1:bun.lock" | grep -v '^      "version": '
}

if git diff --quiet "$LIVE" HEAD -- . "${IGNORE[@]}" &&
  [ "$(dependencies "$LIVE")" = "$(dependencies HEAD)" ] &&
  git diff --quiet "$LIVE" HEAD -- .github/workflows/deploy.yml; then
  answer false "nothing changed since ${LIVE:0:7}, which is live"
fi
answer true "changed since ${LIVE:0:7}, which is live"
