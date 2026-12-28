#!/bin/bash
# Prints the version (X.Y.Z, no v) to release for a commit, or nothing when it is already released.
# Conventional Commits since the latest vX.Y.Z tag:
#   "!" after the type, or a "BREAKING CHANGE:" footer -> major from 1.0.0, minor below 1.0
#   feat                                               -> minor
#   anything else                                      -> patch, so every merge gets a release
# Usage: next-version.sh [repo-dir] [rev]     (defaults: current directory, HEAD)
set -euo pipefail
repo="${1:-.}"
rev="${2:-HEAD}"
g() { git -C "$repo" "$@"; }
semver='^v[0-9]+\.[0-9]+\.[0-9]+$'

# A release that already includes this commit: a re-run, or an older run that finished late.
if g tag --contains "$rev" --list 'v*' | grep -Eq "$semver"; then exit 0; fi

latest="$(g tag --merged "$rev" --list 'v*' | grep -E "$semver" | sort -V | tail -n 1 || true)"
range="$rev"
[ -z "$latest" ] || range="$latest..$rev"
base="${latest#v}"; base="${base:-0.0.0}"

level=patch
re='^([A-Za-z]+)(\([^)]*\))?(!)?: '
while IFS= read -r sha; do
  subject="$(g log -1 --format=%s "$sha")"
  if [[ "$subject" =~ $re ]]; then
    if [ -n "${BASH_REMATCH[3]}" ]; then level=breaking; break; fi
    [ "$(printf '%s' "${BASH_REMATCH[1]}" | tr 'A-Z' 'a-z')" != feat ] || level=minor
  fi
  body="$(g log -1 --format=%b "$sha")"
  if grep -Eq '^BREAKING[ -]CHANGE: ' <<< "$body"; then level=breaking; break; fi
done < <(g log --format=%H "$range")

IFS=. read -r major minor patch <<< "$base"
if [ "$level" = breaking ] && [ "$major" -ge 1 ]; then
  echo "$((major + 1)).0.0"
elif [ "$level" != patch ]; then
  echo "$major.$((minor + 1)).0"
else
  echo "$major.$minor.$((patch + 1))"
fi
