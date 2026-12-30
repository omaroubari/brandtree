# Brandtree issue agent

GitHub Actions handles issue events, permissions and publishing. Promigence runs
Codex, the checkout, dependency installation and checks in a new sandbox for each
eligible issue. No workstation or persistent runner is required.

## Setup

Enable GitHub Actions and allow Actions to create PRs. Configure these repository
secrets only for a trusted repository with restricted write access.

- `PROMIGENCE_API_KEY` is a dedicated Promigence key with run access.
- `CODEX_AUTH_B64` is the base64-encoded auth.json from a separate ChatGPT
  login used exclusively for automation. Base64 is transport encoding. Treat
  it as a password. The secret is static. Replace it when the session expires
  or refresh credentials rotate. Never commit it or print it to logs.

To renew, use an isolated Codex profile on a trusted machine with gh authenticated.

```sh
(
  set -eu
  export CODEX_HOME="$(mktemp -d)"
  codex login -c 'cli_auth_credentials_store="file"'
  test -s "$CODEX_HOME/auth.json"
  base64 < "$CODEX_HOME/auth.json" | tr -d '\n' | gh secret set CODEX_AUTH_B64 -R omaroubari/brandtree
  rm "$CODEX_HOME/auth.json"
)
```

The workflow starts on the default branch after merge. Issues opened by users with
write permission qualify immediately. Review an outside issue and apply the
`codex-approved` label as a maintainer. Reapply after edits. The agent can look up comments as untrusted context. Comments do not grant approval.
Existing issues can be opted in with the label. A previously generated PR or
bot reply suppresses duplicate publication. Rerun a failed job in Actions after
checking for a partially pushed branch.

## Boundaries

A pinned Promigence runner image receives the public main commit. The fork is
limited to one hour and USD 1 per issue. Set a project budget separately for an
aggregate cap. Cleanup runs even after errors. If GitHub cancels the job before
cleanup, check the issue label in Promigence and the sandbox expiration.

The research job has read-only contents, issue and pull request permissions.
Its temporary GitHub token goes into a root-only file in Promigence. The
`github_read` tool runs fixed `gh` commands for Brandtree searches, issue
and PR details, comments, reviews and diffs. The sandbox shell runs as an
unprivileged worker without access to either credential.

A separate job receives the issue snapshot, response and patch via a one-day
workflow artifact. Only this job has GitHub write permissions. The publisher applies
the returned patch to a temporary Git index, checks paths and revalidates the
issue before pushing. The agent never merges. Review CI and any required
workflow approvals on generated PRs.

Run `node --test .github/issue-agent/*.test.mjs` for offline tests.
