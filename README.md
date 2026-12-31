# Agent Merge Broker

**Crash-recoverable repository transactions for code-producing agents and humans.**

Agent Merge Broker coordinates committed work, validates exact Git artifacts, and keeps publication
and optional approval bound to the recorded candidate and target. It runs locally with Git; the
forge remains the final authority over the protected branch.

## Install once, use across projects

You need Node.js 22+ and Git 2.31+. If you're upgrading, [back up the runtime first](https://wespitfire.github.io/agent-merge-broker/docs/getting-started#upgrade-the-broker).

```bash
npm install -g agent-merge-broker
```

This [single package](https://www.npmjs.com/package/agent-merge-broker) includes the CLI,
Node API and MCP server.

## Set up a repository

Run this in a clean checkout that uses `origin/main` as its base.

```bash
merge-broker init --base-ref origin/main
```

Review the detected validation commands in `.merge-broker/config.json`. They run with your
permissions. Commit the shared policy and agent instructions, then check the setup.

```bash
git add .merge-broker AGENTS.md
git commit -m 'Configure Agent Merge Broker'
merge-broker doctor
```

The private signing key and runtime state stay in Git's common directory.
See [Getting started](https://github.com/WeSpitfire/agent-merge-broker/blob/main/docs/GETTING_STARTED.md#2-install-and-initialize)
for the walkthrough.

## How it works

Choose the entry route that matches how work reaches your repository:

- **Coordinate:** workers claim scope and submit commit receipts; the broker batches, validates,
  publishes, and reconciles their work.
- **Gate:** another trusted producer already has a branch; the broker retains its exact commit and
  tree and validates them against policy from a separately registered protected base.

It does not spawn agents, resolve conflicts with AI, or replace your validators, reviewers, branch
protection, or forge merge queue.

Gate requires Git 2.46+. Linux, macOS and Windows are supported. The GitHub CLI is required
only for GitHub pull-request publication.

Coordinate reads configuration from the controlled local checkout. Gate adoption and
protected-branch provenance verification load policy from the exact protected base.

## Route 1: coordinate participating workers

In each worker's linked worktree:

```bash
merge-broker task claim SEARCH-1 --holder worker/search --path 'src/search/**'
# Edit and commit the change.
merge-broker task candidate SEARCH-1 --since-base
```

The integration owner then runs:

```bash
merge-broker plan
merge-broker integrate --dry-run
merge-broker integrate
merge-broker status
```

Expiring leases reduce predictable collisions; commit receipts identify immutable work. The broker
schedules compatible receipts, cherry-picks them in a disposable worktree, runs configured
validation, and retains one candidate. Publication is explicitly configurable as local-only, remote
branch, or GitHub pull request. Optional approval binds evidence and permission to the exact
candidate, base, and policy revision. Durable intents allow interrupted publication and merge
decisions to be reconciled.

Use [Getting started](https://github.com/WeSpitfire/agent-merge-broker/blob/main/docs/GETTING_STARTED.md) for validation, publication, approval, service, and
recovery recipes. The [worker protocol](https://github.com/WeSpitfire/agent-merge-broker/blob/main/docs/PROTOCOL.md) documents CLI/JSON, Node, and permission-
separated stdio MCP integration.

## Route 2: validate a trusted existing branch

From a reviewed checkout whose protected base contains the committed broker policy:

```bash
merge-broker candidate authority setup
merge-broker candidate adopt --ref refs/heads/producer/candidate
merge-broker candidate show <submission-id>
```

The candidate must already exist locally and be a nonempty linear descendant of the registered
base. Gate derives its history and paths, materializes its raw Git bytes, and runs the base's
broker-authoritative validators. A `SubmissionRecord` reports `validated`, `rejected`, or `failed`
without inventing tasks or leases. A rejected candidate exits nonzero.

Version 0.15.0 includes these operational commands:

```bash
merge-broker doctor --gate
merge-broker candidate show <submission-id> --logs
merge-broker candidate attest <submission-id> --output candidate.dsse.json
merge-broker candidate archive <submission-id>             # preview
merge-broker candidate archive <submission-id> --apply     # retains its Git ref
merge-broker candidate list --all
```

Detached attestations use Ed25519 DSSE and a versioned in-toto validation statement. Offline
verification requires an independently trusted key and expected commit, tree, base, policy digest,
and authority digest. A valid signature can describe a rejection; validation evidence never grants
merge authorization. [Protocol](https://github.com/WeSpitfire/agent-merge-broker/blob/main/docs/PROTOCOL.md) includes the full verifier command, abandonment,
retention options, and immutable [schema identities](https://github.com/WeSpitfire/agent-merge-broker/blob/main/schemas/identities.json).

Gate accepts trusted local code. A disposable worktree is not an execution sandbox. Read the
[security model](https://github.com/WeSpitfire/agent-merge-broker/blob/main/docs/SECURITY.md) before choosing the broker host and credentials.

## Advanced options

### Smaller install without MCP

If you only need the CLI and Node API, you can use `agent-merge-broker-core` **instead of**
`agent-merge-broker`. Install only one package because both provide `amb` and `merge-broker`.
See [advanced options](https://github.com/WeSpitfire/agent-merge-broker/blob/main/docs/GETTING_STARTED.md#advanced-options)
for the smaller install, version pins and project-local setup.

### Try both routes locally

The optional demos run from source in temporary repositories.

```bash
git clone https://github.com/WeSpitfire/agent-merge-broker.git
cd agent-merge-broker
npm install
npm run build
npm run example
npm run example:gate
```

The Coordinate example combines four commits from two workers and rejects an overlapping claim.
The Gate example validates one candidate, rejects another, signs the accepted result, verifies it
offline, and previews archival.

## Version 1.0.0

The stable contract covers Coordinate and trusted local-ref Gate validation, retention,
diagnostics and detached signed evidence. It includes the CLI, JSON results, public Node API,
MCP tool inputs, error codes and saved formats. Gate approval, publication and merge
authorization remain planned.

See the [compatibility and support policy](https://wespitfire.github.io/agent-merge-broker/docs/compatibility),
[changelog](https://github.com/WeSpitfire/agent-merge-broker/blob/main/CHANGELOG.md) and
[release record](https://github.com/WeSpitfire/agent-merge-broker/blob/main/docs/acceptance/1.0.0.md).

## Operate and contribute

`status` supplies next actions; `doctor`, `events`, and `metrics` help diagnose them. `recover`
replays local interrupted operations. Coordinate publication uses `batch publish`, `batch sync`,
and `batch refresh` to observe the forge before proceeding. Gate archival preserves audit records,
and releasing a retained Git ref requires an explicit option.

`storage show` reports broker-managed file sizes without reading file contents.
`storage compact --older-than 30` previews lossless compression of closed audit-log rotations;
add `--apply` to perform it. It does not prune evidence, recovery state, keys, worktrees, or Git refs.
Upgrade all audit readers first: versions before 0.15.0 cannot read compressed rotations.
See the [storage recipe](https://github.com/WeSpitfire/agent-merge-broker/blob/main/docs/GETTING_STARTED.md#inspect-and-compact-storage).

For protected-branch enforcement of Coordinate provenance, pin the composite action to the matching
release tag (`WeSpitfire/agent-merge-broker/verify@v1.0.0`). Configuration examples are in
[Getting started](https://github.com/WeSpitfire/agent-merge-broker/blob/main/docs/GETTING_STARTED.md) and the [release guide](https://github.com/WeSpitfire/agent-merge-broker/blob/main/docs/RELEASING.md).

Source verification includes the full test suite, both examples, and installation of the actual npm
tarball. Publication waits for the same immutable commit to pass Linux, macOS, and Windows checks
and publishes the tested tarball through npm trusted publishing.

See [Architecture](https://github.com/WeSpitfire/agent-merge-broker/blob/main/docs/ARCHITECTURE.md),
[Vision](https://github.com/WeSpitfire/agent-merge-broker/blob/main/VISION.md),
[Contributing](https://github.com/WeSpitfire/agent-merge-broker/blob/main/CONTRIBUTING.md), and
[Support](https://github.com/WeSpitfire/agent-merge-broker/blob/main/SUPPORT.md). The project is licensed under [Apache-2.0](LICENSE). Software, saved formats
and attestation predicates have separate versioning rules.
