#!/bin/bash
# Offline tests of next-version.sh on throwaway repositories.
set -euo pipefail
script="$(cd "$(dirname "$0")" && pwd)/next-version.sh"
repo="$(mktemp -d)"
trap 'rm -rf "$repo"' EXIT
g() { git -C "$repo" -c user.name=t -c user.email=t@example.com -c commit.gpgsign=false -c tag.gpgsign=false "$@"; }
failed=0
check() {
  local got; got="$("$script" "$repo" "${3:-HEAD}")"
  if [ "$got" = "$2" ]; then echo "ok   $1"; else echo "FAIL $1: expected '$2', got '$got'"; failed=1; fi
}
commit() { g commit -q --allow-empty "$@"; }
# case_of <tag> <expected> <name> <commit args...>
case_of() {
  local tag="$1" expected="$2" name="$3"; shift 3
  g tag -l | xargs -r git -C "$repo" tag -d > /dev/null
  commit -m "chore: base"; g tag "$tag"; commit "$@"
  check "$name" "$expected"
}

g init -q -b main
commit -m "chore: start"
check "no tags" 0.0.1
case_of v0.1.1 0.1.2 "fix is a patch" -m "fix: a"
case_of v0.1.1 0.1.2 "docs still releases a patch" -m "docs: a"
case_of v0.1.1 0.1.2 "non-conventional subject is a patch" -m "Update something"
case_of v0.1.1 0.2.0 "feat is a minor" -m "feat(ui): a"
case_of v0.9.9 0.10.0 "breaking below 1.0 is a minor" -m "fix!: a"
case_of v1.2.3 2.0.0 "breaking from 1.0 is a major" -m "refactor(api)!: a"
case_of v1.2.3 2.0.0 "breaking footer" -m "fix: a" -m "BREAKING CHANGE: b"
case_of v0.10.0 0.10.1 "versions sort as numbers" -m "fix: a"
g tag v0.9.0 HEAD~1; check "the greatest tag wins" 0.10.1
g tag not-a-version; check "other tags are ignored" 0.10.1
released="$(g rev-parse HEAD)"; g tag v0.10.1
check "already released commit" ""
commit -m "feat: later"; g tag v0.11.0
check "older commit inside a later release" "" "$released"
g switch -qc topic; commit -m "feat: in a branch"; g switch -q main
g merge -q --no-ff topic -m "Merge pull request #1 from x/topic"
check "a merge commit counts the commits it brings" 0.12.0
exit "$failed"
