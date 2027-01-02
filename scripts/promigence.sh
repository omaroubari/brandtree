#!/bin/sh
set -eu

ref=refs/heads/main
branch=work
usage() {
  echo 'Usage: pnpm sandbox:fork [--pr NUMBER]' >&2
  exit 2
}

if [ "$#" -ne 0 ]; then
  [ "$#" -eq 2 ] && [ "$1" = --pr ] || usage
  case "$2" in
    ''|0*|*[!0-9]*) usage ;;
  esac
  ref=refs/pull/$2/head
  branch=pr-$2
fi

result=$(promigence fork --snapshot brandtree-12ec042 --count 1 --timeout 60m --cap 0.47 --json) || {
  printf '%s\n' "$result" >&2
  exit 1
}
id=$(printf '%s' "$result" | node -e '
  const result = JSON.parse(require("node:fs").readFileSync(0, "utf8"))
  const id = result.sandboxes?.[0]?.sandbox_id
  if (!result.ok || !id) throw new Error(JSON.stringify(result))
  process.stdout.write(id)
')

# Fetch the actual PR head, including fork PRs, rather than GitHub's test merge.
echo "Preparing $id from $ref" >&2
promigence exec --sandbox "$id" --cwd /work/repo --json -- sh -ec '
  git fetch origin "+refs/heads/main:refs/remotes/origin/main"
  if [ "$1" = refs/heads/main ]; then
    git switch -c "$2" --no-track origin/main
  else
    git fetch origin "$1"
    git switch -c "$2" FETCH_HEAD
  fi
  CI=true pnpm install --frozen-lockfile
  git log -1 --oneline
' sh "$ref" "$branch"
echo "Ready: $id (use --cwd /work/repo)"
