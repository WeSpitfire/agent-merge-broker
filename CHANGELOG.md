# Changelog

## 1.0.0 — 2026-12-31

The first stable release covers the Coordinate workflow from path claims through protected
publication, approval and reconciliation. Gate retains and validates trusted local Git refs
and produces signed evidence for offline verification. Gate merge authorization remains planned.

### Compatibility and upgrades

- The [stable interfaces](docs/COMPATIBILITY.md#interface-stability-and-support) now follow
  Semantic Versioning. Version 1.0 keeps the RC2 public interfaces and saved formats.
- Node.js 22+ is required. Coordinate needs Git 2.31+ and Gate needs Git 2.46+.
- Before upgrading, [drain in-flight work and back up the complete runtime](docs/GETTING_STARTED.md#upgrade-the-broker).
  Upgrade all readers together, inspect migrations and check the repository with `doctor`.

### Fixed

- Raised the minimum MCP server SDK version to `2.6.0` and Zod to `4.6.7` to address
  dependency advisories. The broker continues to use local stdio for MCP. The development
  lockfile now resolves `fast-uri` to `3.1.9`.
- Both npm packages link to the working [GitHub Pages site](https://wespitfire.github.io/agent-merge-broker/).
  The landing page keeps the published install version while a release is being tested.
- The upgrade guide now covers draining work, backing up runtime data and restoring an
  isolated copy. The approval guide links the exact evidence and approval commands.

### Changed

- The main package and the core distribution use the same stable version. Core excludes MCP.
  Each package has its own npm publishing job and registry evidence.

## 1.0.0-rc.2 — 2026-09-29

Second 1.0 release candidate. It changes no interface, saved format, or behavior; it refreshes
dependencies so the final `1.0.0` does not ship with stale requirements. Interface and format
compatibility are unchanged from `1.0.0-rc.1`.

### Changed

- Runtime dependencies: zod 4.5.4 → 4.6.5 and picomatch 4.0.5 → 4.0.7. Neither change alters a
  documented interface; the full verification matrix runs on the updated tree.
- Development dependencies: `@types/node` 26.2.0 → 26.6.3, tsx 4.23.12 → 4.23.15, and a patched
  development-only `fast-uri` (required transitively by ajv) resolving a high-severity advisory.
  Production dependencies carry no known advisories.

## 1.0.0-rc.1 — 2026-09-26

First 1.0 release candidate. This is a prerelease for qualification, not the final
`1.0.0` compatibility or acceptance sign-off.

### Added

- Published npm tarballs from `0.12.0` through `0.16.0` were exercised in an isolated
  source-level upgrade, continuation, and exact-byte restore rehearsal. The acceptance
  record names the tested versions and limits; exact-release-candidate qualification remains.
- Release candidates publish to npm's `next` channel for both distributions. The release resolver
  rejects mismatched version/prerelease metadata before publication; stable versions continue to
  use `latest`.
- Reviewed public declaration, representative CLI JSON, and MCP input-schema baselines detect
  accidental interface changes. Historical migration fixtures retain bytes produced by released
  source with recorded provenance, alongside original-byte backup and continuation checks.
- Fresh-process Coordinate recovery tests interrupt branch push, PR creation, approval recording,
  auto-merge enable/disable, candidate revision, and stale-base refresh at their durable boundaries.
  Fixtures and harnesses remain development-only and are excluded from published packages.
- A reusable development-only forge-adapter contract suite exercises all six publisher methods,
  including exact-head/target binding, lost responses, unknown outcomes, and idempotent retries.

### Changed

- The intended 1.0 scope is explicitly Coordinate plus trusted local-ref Gate validation/evidence.
  Compatibility rules now distinguish each format's versioning and extension rules, immutable
  evidence from mutable state, and the current migration, audit, and filesystem durability limits.

### Fixed

- Package publication dry-runs now pass the resolved npm dist-tag, as newer npm versions
  require an explicit `--tag` for prerelease tarballs even when no publication occurs.
- The foreign-platform lock fixture now chooses a platform different from the test host, fixing
  the Windows verification failure without weakening the lock's live-owner checks.
- `migrate --apply` refuses incomplete scans before any migration writes, including when the file
  inventory exceeds the scan budget between preview and the locked rescan. Incomplete CLI previews
  exit nonzero and no longer claim every saved format is current.
- Auto-merge recovery now verifies the expected head from one coherent forge observation after a
  guarded command loses or rejects its response. A different queued or merged head is never treated
  as successful authorization of the recorded candidate.
- Broker validators start under a registered execution supervisor. Recovery and cleanup wait until
  the old execution is proven stopped, including after the broker dies. POSIX uses a process group;
  Windows uses a native kill-on-close job and an observed empty-job marker. Ambiguous supervisor
  failure preserves recovery state and requires operator inspection before explicit force-unlock.
  This is lifecycle supervision for trusted validators, not a sandbox; deliberately daemonized or
  detached POSIX work remains unsupported.
- Windows supervision survives broker termination long enough to record an empty validator job,
  and suppresses PowerShell bootstrap progress so validator output remains intact. Recovery tests
  use portable module URLs and compare canonical paths across Windows short-name aliases.
- Supervised commands require an explicit launch-specific completion message. A supervisor that
  exits successfully before starting or finishing its command cannot count as passing validation.

- The pre-push guard now inspects the remote ref a push would update, not the local ref. A mapped
  push such as `git push origin HEAD:main` previously bypassed it.
- The systemd unit writes `WorkingDirectory` and `append:` log targets unquoted and escapes `%` and
  `$`. systemd does not strip quotes from those settings, so the generated unit could fail to load or
  silently drop its log. A test runs `systemd-analyze verify` where systemd is available.
- State transactions prove they still hold the state lock immediately before writing, and report the
  new `LOCK_LOST` code instead of writing under a lock that was reclaimed. Linux lock-owner and
  validator execution records bind saved PID probes to the kernel boot and PID namespace, not just
  hostname and platform. Missing, malformed, mismatched, or unreadable identity blocks automatic
  recovery; legacy Linux records require inspected force unlock. Only `ESRCH` proves a probed owner
  dead. Lock owner files are parsed in one place; a second parser had silently dropped the fields
  reclaim safety depends on.
- `doctor` reports the supported Node.js version as 22, matching the package's engines range.
- Support bundles redact private keys, bearer and authorization credentials in free text, URLs of any
  scheme, scp-style Git locators for any user, and fields named for signing keys, API keys,
  authorization, passphrases, cookies, and sessions. Repository and home paths are matched with both
  separator styles, and case-insensitively on Windows.
- `plan --json` redacts lease token hashes, as other task output already did.
- `metrics` counts a record once when an interrupted or replayed prune leaves it in both active state
  and an archive slice.

## 0.16.0 — 2026-09-15

Contract release. It defines the CLI, Node, MCP, error, and saved-format interfaces that `1.0` will
freeze, and contains breaking changes; read the upgrade notes below before installing.

### Breaking

- The root Node API is curated to its supported surface. `MergeBroker`, configuration loading and
  validation, the GitHub publisher and `ForgePublisher` types, provenance and attestation
  verification, schema identities, `BrokerError`, the error-code registry, and record types remain;
  internal modules such as `GitRepository`, `StateStore`, service and hook helpers, bootstrap
  detection, the scheduler, support bundles, signing helpers, and zod schema objects are no longer
  exported. `MergeBroker.repo`, `store`, and `publisher` are internal and absent from the published
  types.
- `inspectStorage(store, …)` and `compactAuditStorage(store, …)` are replaced by
  `MergeBroker.inspectStorage(cwd?)` and `MergeBroker.compactAuditStorage(cwd?, options)`.
- CLI exit statuses are now `0` success, `1` rejection, `2` invalid usage or input, `3` refused or
  failed operation, and `4` internal error. Previously every failure exited `1`. `doctor` now exits
  `1` whenever the host is not operational, not only with `--gate`.
- Operator MCP servers record evidence, approvals, and change requests under the actor they start
  with (`--actor` or `MERGE_BROKER_ACTOR`). The tools' `actor` input is no longer required, a
  different value is rejected, and without a configured actor the tools refuse with `ACTOR_REQUIRED`.
- `INVALID_ARGUMENT` is renamed `INVALID_ARGUMENTS`, and the CLI reports `INTERNAL_ERROR` instead of
  `UNEXPECTED` for unexpected failures, matching MCP.

### Added

- `BROKER_ERROR_CODES` and `BROKER_ERROR_CATEGORIES` export every stable error code and its category.
  Twelve previously emitted but undocumented codes are now documented, plus `OUTPUT_EXISTS` for an
  attestation output path that already exists.
- An interface stability and support policy in [Compatibility](docs/COMPATIBILITY.md).
- `merge-broker-mcp --agent` and `--actor` set the worker and operator identities.
  `batch verify`, `batch approve`, and `batch request-changes` accept the actor from
  `MERGE_BROKER_ACTOR`, refusing a conflicting `--actor`.
- A table of principals, authorized operations, and recorded names for every transport in
  [Security](docs/SECURITY.md).
- `merge-broker migrate` and `MergeBroker.migrate()` report every saved format's version and status.
  `--apply` upgrades files written by older releases after backing up their original bytes, and
  refuses with the new `MIGRATION_BLOCKED` code when a file comes from a newer release or cannot be
  read. Saved-format compatibility rules are documented in [Compatibility](docs/COMPATIBILITY.md).
- JSON Schemas for broker state, archived state slices, and audit events, generated from the runtime
  decoders and published with immutable snapshot identities. [Protocol](docs/PROTOCOL.md) lists
  every saved format and its schema.

### Changed

- `prune` writes `version: 1` in archived state slices. Slices without a version remain readable as
  version 1; a slice with an unknown version is ignored rather than reinterpreted.
- Audit reads skip lines that lack the stable event envelope, as they already skipped invalid JSON.

### Fixed

- Files named on the command line that cannot be read or created report `INVALID_ARGUMENTS` or
  `OUTPUT_EXISTS` instead of an internal error.

### Upgrade notes

1. Stop the service or `serve` loop, MCP servers, and agents that share the repository's broker state.
2. Install `0.16.0` everywhere that reads that state, then run `merge-broker migrate` and, if it
   reports upgradable files, `merge-broker migrate --apply`. Originals are kept under the reported
   backup directory.
3. Update workflows to `WeSpitfire/agent-merge-broker/verify@v0.16.0`.
4. Start operator MCP servers with `--actor` or `MERGE_BROKER_ACTOR`; their approval and evidence
   tools now refuse without one.
5. Change scripts that treat any failure as exit `1`: usage and input errors now exit `2`, refused or
   failed operations `3`, and internal errors `4`. `doctor` exits `1` whenever the host is not
   operational.
6. Change JSON consumers that match `INVALID_ARGUMENT` or `UNEXPECTED` to `INVALID_ARGUMENTS` and
   `INTERNAL_ERROR`.
7. Node callers importing internal modules must move to `MergeBroker` methods, including
   `MergeBroker.inspectStorage` and `MergeBroker.compactAuditStorage`.

## 0.15.1 — 2026-09-15

Security release. Upgrade from 0.15.0, whose verify action cannot run.

### Security

- Fixed validator placeholder expansion: placeholders are now substituted in one pass, so a task ID
  containing `{files}` can no longer receive the quoted file list and turn a committed path into
  shell syntax. Local validation now rejects task IDs that claims would reject.
- Broker Git commands inside integration and worker worktrees now run with an isolated empty hooks
  directory. Previously, a relative `core.hooksPath` (as set by `install-hooks` or husky) let
  hooks committed by a worker run during status checks, provenance staging, and squash, after
  validation had passed. The provenance manifest is no longer written through a submitted symlink.
- Worker-profile MCP servers now use a stored lease token only for tasks they claimed or reopened,
  or for leases held under their explicit `MERGE_BROKER_AGENT` identity. Other workers receive
  `LEASE_NOT_OWNED`.
- `verify-provenance` now rejects a manifest with no authoritative validation when protected-base
  policy uses `broker` authority, and fails closed when a base policy file exists but is unreadable,
  invalid JSON, or has mistyped enforcement fields. Previously such a policy was treated as absent
  and signature requirements were silently dropped.
- The verify composite action now runs the `merge-broker` executable through
  `npx --package` from an empty temporary directory. The previous invocation could not resolve an
  executable, and running inside the checkout let a committed `.npmrc` or `node_modules` choose the
  verifier. It installs Node.js 22 only when the runner's default is older.
- On Windows, commands no longer search the working directory before `PATH`, so a committed
  `git.exe` or `powershell.exe` in a candidate worktree is not executed. PowerShell quoting now
  doubles typographic single quotes, and validator timeouts force-terminate the whole process tree.
- `doctor` reports `signingKeyReachableByValidators` and warns when local validators run beside the
  provenance signing key. The security model now states that same-user validators can read that key.

### Fixed

- `verify-provenance` compares changed paths with the same rename-free, NUL-delimited listing the
  broker records, so renamed and non-ASCII paths no longer fail verification.
- State, token, key, and manifest writes now sync file data and directory entries before replacing
  the previous file, and first-use state creation links a complete file into place. An audit line
  truncated by a crash no longer swallows the next event.
- The packaged smoke test skips its npm publication dry-run when the version is already published,
  so CI no longer fails on every run after a release.
- The documentation site sync rewrites anchored links to every synced guide, which fixes the Pages
  build, and a release test now rejects repository-relative links in synced pages.

### Upgrade notes

- Repositories that sign provenance under `broker` authority with no authoritative validators will
  now fail `verify-provenance`. Add `validation.authoritative` commands on the protected base and
  re-cut open batches, or deliberately select `required-ci` authority.
- Give each MCP worker server a distinct `MERGE_BROKER_AGENT` if it must resume leases after a
  restart.
- Update workflows to `WeSpitfire/agent-merge-broker/verify@v0.15.1`; `verify@v0.15.0` cannot run.

## 0.15.0 — 2026-09-06

### Added

- Added an `agent-merge-broker-core` companion package for the Coordinate/Gate CLI and core Node
  API without the MCP server or SDK dependency. The existing full package preserves its MCP and
  Node API compatibility. The core package has a separate publication and publisher setup.
- Added metadata-only `storage show` reporting and preview-first `storage compact --older-than`
  for lossless gzip compression of closed audit rotations. Applying compaction requires `--apply`;
  active state, evidence, signing keys, worktrees, and retained Git refs are not pruned.
  Upgrade all audit readers first: older released brokers cannot read gzip rotations.

### Changed

- Made version-pinned, install-once onboarding the default, with explicit npm-cache execution and
  project-local lockfile options. Projects need not add the broker as a dependency to use its CLI.
- Trimmed published tarballs to runtime code, TypeScript definitions, schemas, templates, README,
  and license. Debug maps are omitted; long guides/examples remain in the source repository.
  README links resolve online even when guides are not included in the installed package.
- Added dual-tarball consumer checks and package footprint budgets. Core publication has a separate
  verified artifact and opt-in trusted-publishing job; initial npm package bootstrap is deliberate.

## 0.14.2 — 2026-09-06

### Fixed

- Accepted both npm 10's root-level publish dry-run JSON fields and npm 11/12's package-name wrapper
  when checking the tested tarball. Versions `0.14.0` and `0.14.1` have immutable GitHub tags but were
  not published to npm; `0.14.2` is the corrected release published to npm.

## 0.14.1 — 2026-09-06

This GitHub release was not published to npm; its dry-run JSON compatibility correction is in `0.14.2`.

### Fixed

- Prefixed the tested release tarball path with `./` so npm treats it as a local package rather than
  GitHub shorthand. Added a publish dry-run to the packaged smoke test to verify that path before
  granting publication authority.
- Updated release references to `0.14.1`. The immutable `v0.14.0` GitHub tag remains available, but
  its npm publication failed before uploading a package. Version `0.14.1` is the first npm release
  target for the features below; confirm completed publication in npm's version history.

## 0.14.0 — 2026-09-06

This GitHub release was not published to npm; its publishing-path correction is in `0.14.1`.

### Added

- Added Gate readiness checks through `doctor --gate`, captured validator output through
  `candidate show --logs`, archived-submission inspection with `candidate list --all`, and
  submission counts in metrics.
- Added deliberate `candidate abandon --reason` and preview-first `candidate archive` operations.
  Abandonment preserves the original evidence and retries cleanup without rerunning validators.
  Archival retires terminal records from active state while preserving their audit history; refs
  remain retained unless `--release-artifacts` explicitly releases the exact broker-owned ref.
- Added detached Ed25519 DSSE attestations containing an in-toto Gate validation statement, plus
  offline verification against an independently trusted public key and expected artifact, base,
  policy, and authority. Signed validation evidence does not authorize publication or merging.
- Added fingerprint-addressed, packaged schema snapshots and an identity manifest while preserving
  legacy schema aliases. Added a runnable local Gate example with accepted and rejected candidates.
- Added runtime validation of saved state with field-specific corruption diagnostics, portable
  GitHub CLI test fixtures, and real subprocess termination/restart recovery tests.

### Changed

- Raised the minimum Node.js version to 22, from 20.12 in `0.13.0`. The reusable release matrix
  tests Node.js 22, 24, and 26 on Linux, macOS, and Windows.
- Publication now waits for all platform checks against one immutable commit, installs and exercises
  the actual npm tarball, and publishes those tested bytes with npm trusted publishing/provenance.
- Extracted pure candidate lifecycle and Git locator logic and Gate retention into focused internal
  modules while preserving the public Coordinate API.
- Shortened the README into Coordinate and Gate entry routes and aligned operations, security,
  compatibility, release, and roadmap documentation with the implemented capability boundaries.

## 0.13.0 — 2026-09-04

### Added

- Added validation-only Gate intake for trusted Git refs already present in the broker repository.
  `candidate authority setup` first records a versioned protected-target trust root at a fixed path
  in Git's common directory; `candidate adopt --ref` then pins the exact commit, derives its
  base-relative history and paths, loads committed policy from the registered base, and records a
  standalone, schema-backed submission without manufacturing tasks, leases, receipts, or batches.
- Added `candidate list` and `candidate show`, plus recovery of interrupted `received` and
  `validating` submissions.

### Changed

- Validator environments now expose `MERGE_BROKER_SUBMISSION_ID` during trusted local-ref intake.
- Validators now receive an owner-readable UTF-8 JSON path list through
  `MERGE_BROKER_FILES_FILE`, `MERGE_BROKER_FILES_FILE_FORMAT=json`, and shell-safe `{filesFile}`.
  Inline input remains the compatibility default but fails closed when either legacy representation
  exceeds 4 KiB; `filesInput: "json"` explicitly selects file-only transport for large path sets.
- Gate requires Git 2.46 or newer, binds protected-base refresh to the canonical fetch URL (separate
  from any publication `pushurl`), rejects and scrubs Git repository/index/object/history and
  configuration-injection or transport-command overrides, refuses configured URL/transport
  rewrites, proxy/TLS/routing overrides, and exact-locator remote shorthand collisions, physically
  binds local transport paths, rejects URL forms whose Git and web interpretations differ,
  recursively inspects the owned object store, recomputes commit/tree/blob identities,
  applies documented aggregate diff/tree/path ceilings, materializes raw filter-free blob bytes,
  binds state/worktree/cache/hook directories to physical filesystem identities, journals retained-ref
  establishment and later loss, bounds untracked-path diagnostics, and serializes authority
  replacement against adoption and recovery.

### Fixed

- Kept exact-target checks compatible with Git for Windows' standard unscoped Schannel TLS backend,
  and made lock release retry transient Windows sharing violations without weakening nonce fencing.

## 0.12.1 — 2026-09-04

### Added

- Added a truthful product vision and capability-based roadmap that distinguish today's Coordinate
  mode from planned external-candidate Gate and generalized Verify modes.

### Changed

- Reframed the README, package metadata, and website around crash-recoverable exact-candidate
  repository transactions while preserving the current package, CLI, and project identities.
- Expanded the architecture, protocol, security, compatibility, and operations documentation to
  cover v0.12 locks, durable intents, reconciliation, topology proofs, adapter obligations, upgrade
  boundaries, and actionable error recovery.

### Fixed

- Aligned the published configuration schema with runtime support for declaring auto-merge while
  publication remains disabled, while continuing to reject branch-mode and draft auto-merge.
- Made the documentation site redeploy for every canonical content source and replaced its
  inaccurate source-declaration test count with the supported cross-platform CI matrix.
- Replaced a historical but copyable nonexistent `verify@v1` reference with an existing immutable
  action tag.
- Made abandoned-integration cleanup replayable across another process stop, use the persisted
  branch name and expected SHA, remove partial worktree directories, and preserve branches checked
  out for operator inspection.
- Made JSON CLI usage errors follow the documented machine-readable error envelope and made
  `serve --once --json` return exactly one summary document.
- Made human refresh output distinguish an already-current batch, terminal reconciliation, and a
  pull request that a reviewer had already closed.

## 0.12.0 — 2026-09-04

### Added

- Durable journals for publication, auto-merge enablement and revocation, candidate revision, and
  stale-base refresh operations, allowing unattended service restarts to finish interrupted work.
- Per-batch operation serialization, recoverable lock ownership, and an operator-visible recovery
  path for abandoned dynamic batch locks.
- Durable Git remote fingerprints and host-qualified forge selectors so publication remains bound
  to the repository and target selected when a batch was assembled.

### Changed

- `serve --publish` now reconciles and safely retries prepared batches, partial publication,
  auto-merge hand-offs, policy changes, and stale bases before integrating more work.
- The exported `ForgePublisher` contract now requires exact pull-request identity and explicit
  observed auto-merge state, including an `undefined` result when the forge cannot prove it.
- Broker-generated Git commits use a stable broker identity with signing and ambient repository
  hooks disabled, making integration behavior consistent across clean Windows, macOS, and Linux
  hosts.

### Security

- Auto-merge authorization remains bound to the exact candidate SHA, base SHA, policy revision,
  required evidence, authorized actor, pull-request target, and durably recorded forge repository.
- Merge reconciliation proves the accepted fast-forward, squash, two-parent merge, or linear rebase
  topology before releasing dependent tasks.
- Revocation, reviewer closure, force-push, reopened pull request, remote retargeting, and
  configuration-downgrade races now fail closed without leaving a possibly-live auto-merge request
  behind.

### Fixed

- Publication and refresh failures no longer strand the queue or create duplicate pull requests.
- Validators can no longer validate bytes different from the retained candidate through worktree
  mutation or ambient Git hooks.
- Stale bases, policy drift, interrupted refreshes, and approval retries now converge to an
  auditable terminal or retryable state after a process restart.

## 0.11.0 — 2026-09-03

### Added

- First-class Windows support: non-profile PowerShell validation, process-tree timeout cleanup,
  per-user Task Scheduler services, a cross-platform Node acceptance demo, and release-gating CI.
- A stdio MCP adapter with separate worker and operator tool profiles. Worker calls use locally held
  lease tokens without returning them to the model, and merge-authorizing tools exist only in the
  operator profile.
- Actionable human status, sanitized `doctor --support-bundle` output, and archive-aware audit and
  metrics reads.
- Conservative Go, Rust, and Python bootstrap detection plus repository-relative validator working
  directories for nested packages.

### Changed

- Hook installation composes with repository-local hook directories and preserves unrelated default
  hooks. `install-hooks --print` supports explicit composition when another tool owns `pre-push`.
- Background-service installation fails early when publication is disabled.
- Documentation now publishes a platform matrix, Windows operating notes, MCP capability guidance,
  safe support-bundle workflow, release-availability notice, and an explicit list of functionality
  that is not included today.

## 0.10.0 — 2026-09-02

### Added

- `init` now detects declared JavaScript and SwiftPM validation entry points, installs a managed
  root `AGENTS.md` contract, reports unresolved project-specific configuration, and returns an
  explicit operational-readiness result.
- Validators can request native hardware execution on translated macOS processes and receive an
  isolated `MERGE_BROKER_CACHE_DIR` shared across one integration transaction.

### Changed

- Initialization is idempotent for existing repositories: it preserves configured validation and
  owner instructions while repairing missing managed files and legacy unsigned provenance.
- `doctor` distinguishes component health from operational readiness and reports the process and
  native host architectures, validation readiness, and whether the root agent contract is installed
  and committed.

## 0.9.0 — 2026-08-31

### Added

- Candidate revision intents make branch publication recoverable across an interrupted state
  finalization, and integration now rejects a task receipt replaced after planning.
- `ForgePublisher` is an injectable Node API boundary; the GitHub CLI publisher remains built in.
- `doctor` reports toolchain, remote/base, forge authentication, committed policy, hooks, service,
  locks, provenance, and unfinished transaction readiness.
- A full getting-started guide, community support/conduct files, and structured issue templates.

### Security

- Validator output is memory-bounded while commands run, and timeouts terminate the POSIX process
  group. Runtime directories/files now receive explicit 0700/0600 modes without changing a
  caller-owned custom token directory.
- Auto-merge defaults off, every auto-merge call carries an exact head SHA, and service installers
  refuse to overwrite or remove unowned supervisor files.

### Fixed

- systemd user services now write stdout and stderr to the log path reported by the CLI.
- The generated config is validated against the published JSON Schema during tests, packaged demos
  are included in npm tarballs, numeric CLI options fail closed, and documentation edit links point
  at their real source files.

## 0.8.1 — 2026-08-30

### Fixed

- SHA-bound approval now works with GitHub CLI versions that do not expose `baseRefOid` through
  `gh pr view --json`. The broker detects that specific capability gap, retrieves the exact head
  and base refs through `gh api`, and fails closed if the pull request head changes between the two
  snapshots.

## 0.8.0 — 2026-08-28

### Added

- **Exact candidate approval.** Optional approval policy binds required GitHub checks, named manual
  evidence, and explicit authorization to the integrated candidate SHA, base SHA, and policy
  revision. Publishing no longer enables auto-merge before that gate when the policy is required.
- `batch verify`, `batch approve`, and `batch request-changes` expose verification and authorization
  as separate, auditable capabilities. Approvers can be restricted by configured actor identity.
- `task candidate` replaces ambiguous completion language while `task submit` remains a compatible
  alias. `task abandon` is the explicit cancellation alias.
- `task reopen` and `task revise` keep corrective work on the same integration branch and pull
  request. The guarded force update archives the former candidate as `superseded` and starts the new
  revision with no inherited evidence or approval.
- Candidate state and evidence have a published JSON schema, and human/JSON status surfaces show
  verification progress, exact bindings, approval, and blocking reasons.

### Security

- Approval re-reads the live pull request, requires an exact head/base binding, rejects conflicts or
  requested changes, verifies every task remains outside an editing lease, and passes the candidate
  SHA to GitHub's merge head guard. External PR-head mutations block the candidate; an out-of-band
  merge without matching approval is recorded as an invariant violation.
- Base or candidate changes invalidate all prior verification and approval. Editing leases remain
  enforceable during revision without being kept artificially alive through long CI and review.

### Compatibility

- Existing version-one configurations receive `approval.required: false` defaults and retain the
  pre-0.8 publication behavior until they opt into the gate.

## 0.7.1 — 2026-08-28

### Fixed

- Closing a pull request without merging now pauses every affected task as `failed` instead of
  automatically re-queueing its unchanged receipt. This prevents eager services from repeatedly
  publishing rejected work; corrected commits can be reclaimed and submitted normally, while
  `task retry` remains the explicit escape hatch for a deliberate unchanged-receipt retry.

## 0.7.0 — 2026-08-28

### Added

- **Explicit validation authority.** Repositories can select `validation.authority: required-ci` to
  publish an immutable signed pull-request batch after changed-scope preflight, leaving the complete
  suite to protected required CI checks instead of running it serially twice. The mode fails closed
  unless publication uses pull requests, signed provenance is required, and the local authoritative
  list is empty. Existing configurations default to `broker` and keep their current behavior.

## 0.6.0 — 2026-08-25

### Added

- **Authenticated provenance.** New repositories receive an Ed25519 signing identity during `init`.
  The public key is committed as protected-base policy; the mode-0600 private key stays under Git's
  common runtime directory. Remote verification rejects forged, unsigned, or tampered manifests
  when signature policy is required. Existing repositories can migrate with `merge-broker
  provenance setup-signing`, and supervised hosts may supply the key through a file or environment
  secret that validators never inherit.
- **Abandoned integration recovery.** `serve` and `integrate` now recover a durable `running` batch
  left by a killed process after safely acquiring the integration lock. Its tasks return to
  `submitted` without spending their attempt budget, and broker-owned worktree and branch artifacts
  are cleaned. `merge-broker recover` exposes the same operation explicitly, while `doctor` reports
  incomplete transaction state and missing signing credentials.
- `merge-broker install-service` runs the integration loop as a per-user background service — a
  launchd agent on macOS, a systemd user unit on Linux. `serve` already did the work, but only
  while somebody kept a terminal open, so a submitted task could sit in `submitted` for as long as
  nobody happened to look. An agent cannot tell that state apart from having its work rejected, and
  the repository this was written against had a verified batch waiting with nothing driving it. The
  service is scoped per repository, because two checkouts of one project sharing a label would
  leave one of them silently unserved. It is a user service on both platforms: a system daemon
  would need root and would publish as a user who holds neither the SSH key nor the forge
  credentials. On macOS the agent carries an explicit `PATH` — a launchd job inherits almost none,
  and without it the loop starts, cannot see `git`, and does nothing, which looks exactly like
  having nothing to do.
- `serve` now reports what it is doing. It previously wrote only on a merge, a closure, an error, or
  a *completed* integration — so a batch spending minutes in validators produced an empty log, and a
  healthy busy service could not be told apart from a dead one. That was survivable while the loop
  lived in a terminal and fatal once `install-service` moved it into the background, where the log
  file is the only window on it. It now announces startup and its settings, announces a batch
  *before* the work rather than after, reports idleness on a slower clock than the poll so a quiet
  loop still proves it is alive without writing thousands of lines a day, and says it is stopping
  instead of vanishing. Failures and batches returned to the queue go to stderr, progress to stdout,
  and `--json` emits one object per line. `--once` keeps its original single-result output.

### Security

- **Post-assembly merge commits are rejected.** The former update-branch allowance compared changed
  paths, which could not detect malicious conflict resolution inside a path the base also changed.
  The provenance commit must now remain the branch head. A stale batch is closed, re-cut from the
  current base, revalidated, and re-signed with `batch refresh`.
- Remote provenance claims now distinguish cryptographically authenticated manifests from legacy
  structural-only verification. Authenticated enforcement requires a protected-base public key and
  private-key custody outside untrusted worker environments.

### Fixed

- The documented composite action now uses the real exact `v0.6.0` release tag, and the action runs
  the matching package version instead of silently defaulting to `0.3.0`.
- Architecture and protocol documentation now describe the local token vault and signing-key
  custody accurately.
- Service logs resolve through Git's common directory, so `install-service` works from linked
  worktrees where `.git` is a file rather than a directory.
- `batch refresh` now refuses to requeue or create a replacement when the superseded pull request
  could not be closed. The previous best-effort close could leave two remotely mergeable copies of
  the same tasks after a forge failure.
- Runtime dependencies now honor the documented Node 20 minimum instead of installing a Commander
  release whose engine declaration requires Node 22.

## 0.5.0 — 2026-08-17

Surviving a bad afternoon at the forge. A GitHub outage interrupted a publication midway, and the
broker turned a transient 503 into a batch that could not be landed at all.

### Added

- `merge-broker batch refresh <id>` re-cuts a batch the base branch moved past, so it can merge
  again. Previously there was no way back: the operator closed the pull request by hand, reconciled
  state by hand, and integrated again. It re-cuts the same tasks from the current tip and
  re-validates them, which is the point — a stale batch was only ever checked against a base nobody
  merges into any more. Re-cutting rather than merging the base into the branch keeps every batch an
  immutable artifact whose manifest describes exactly the base it was assembled on. The superseded
  pull request is closed first, so nobody can still merge the batch being replaced. Attempts are not
  incremented: nothing about the work failed, the world moved, and charging it against
  `maxAttempts` would eventually retire a task for being unlucky about merge order. A batch that is
  already current is a no-op.

### Fixed

- **Publication records the pull request before attempting auto-merge.** It used to create the pull
  request and enable auto-merge as one step, so a failure at the second threw away the first: the
  batch stayed `prepared` while its pull request existed on the forge. `batch sync` only reconciles
  `published` batches, so the one command built to notice the merge could not see it. Auto-merge is
  now its own step, and failing it leaves a published batch carrying `publishWarning` — something
  that needs a hand, not a publication that did not happen.
- **Publication is idempotent.** It looks for the branch's open pull request before opening one, so
  retrying after a partial failure finishes the job instead of opening a duplicate. A lookup that
  *fails* is not treated as "there is none" — publication stops with `PULL_REQUEST_LOOKUP_FAILED`,
  because the response to none is to create one, and that is how retrying during an outage produces
  duplicates. `batch publish` accepts an already-`published` batch so it can be used to retry.
- **One batch in flight at a time.** `integrate` cut a new batch whenever tasks were queued, even
  with an earlier batch still open. A batch is cut from the base tip so it is born mergeable;
  cutting another while the first is unmerged makes that expire, and whichever merges first strands
  the other behind a base that requires branches to be up to date. Integration now refuses with
  `BATCH_OUTSTANDING` and names the batch to land first. `--force` overrides, and `--dry-run` is
  unaffected — a rehearsal retains nothing, so it can strand nothing.

## 0.4.1 — 2026-08-17

Toolchain maintenance. No behaviour changes.

### Fixed

- Named the node types explicitly in `tsconfig.json`. TypeScript 7 stopped inferring ambient node
  types from `NodeNext` module resolution alone, so every `node:` import failed to resolve and the
  compiler read the specifiers as bare names. The build would have broken on the compiler upgrade
  whether or not the dependency bump arrived with it.

### Changed

- Moved to TypeScript 7.0.2 and `@types/node` 26, the current stable line.
- Updated `commander` to 15. This is the one runtime dependency, so consumers resolving it
  transitively will see the major change.

## 0.4.0 — 2026-08-15

Recovery. Everything here came out of one repository's week of fighting the lifecycle rather than the
merge: the broker was strict in places where strictness protected nothing, and the way out of an
ordinary mistake was to rebuild the task.

### Added

- `merge-broker validate` runs the configured validators against a working tree, before anything is
  submitted. Integration was previously the only thing that knew what "ready" meant, so adopters
  wrote a cheaper approximation for workers to run first — and an approximation is exactly the thing
  that passes locally and fails at integration. This runs the same validators from the same
  configuration, covers uncommitted and untracked files, writes no state, requires no lease, and
  exits non-zero on failure so a worker script can gate on it. Validators see
  `MERGE_BROKER_BATCH_ID=local`.

### Fixed

- `integrate --dry-run` no longer marks tasks `failed` when validation fails. A rehearsal consumed
  the queue: the next integrate found nothing to do and reported `EMPTY_BATCH`, with no indication
  that the dry run had emptied it. The success path already restored `submitted` for this reason;
  the failure path did not.
- A task may be submitted again while `submitted`, replacing its receipt, until its batch is
  assembled. Nothing downstream has read it yet, so the refusal protected only the worker's own
  earlier list of commits — while making "I need one more commit" unrecoverable, since the sole
  remaining lever was `cancel`, which is final and ends the lease.
- `task extend` accepts a `failed` task, as `task claim` already did. Fixing what validation caught
  routinely means touching a file the original scope did not cover, and refusing to widen scope at
  exactly that moment left rebuilding the task as the only way forward.
- Lifecycle refusals name the command that moves the task instead of only reporting its status. The
  state machine is invisible from outside, so `cannot be submitted while batched` was a riddle.
  Submission checks status before the lease for the same reason: batching ends the lease, so the
  honest answer was "its batch is assembled", not "you hold no lease".

## 0.3.0 — 2026-08-15

First public release. The versions below are development history and were never published to npm.


The adoption layer. Everything here already existed as bespoke glue around the broker in the
repository that pilots it; this release moves the generic parts into the tool so a new adopter does
not have to rebuild them.

### Added

- `merge-broker verify-provenance --branch <ref> --head <sha> --base <sha>` proves that a pull
  request head is an unaltered broker batch: assembled on real base history, changing exactly the
  paths its receipts account for, carrying every submitted commit, and validated. It reads only Git,
  so it runs on any forge and before any dependency is installed. It accepts the "update branch"
  merges a protected base produces, and rejects a merge that brings in anything the base does not
  already contain. Verification policy is read from the configuration committed on the base branch,
  never from the change under review.
- A composite GitHub Action at `verify/action.yml`, so requiring the gate is two lines:
  `uses: WeSpitfire/agent-merge-broker/verify@v0.3.0`.
- `merge-broker task submit --since-base` submits the linear commits made after the base the broker
  handed out. Commits whose change is already upstream are skipped by patch identity, so a rebased
  branch does not resubmit landed work.
- The broker now holds the lease token for the worker, mode 0600, beside the state it authorizes.
  Lease-aware commands find it automatically; `--token`, `--token-file`, and `MERGE_BROKER_TOKEN`
  still work, and `task claim --no-store-token` opts out. Previously the token was shown once and
  every adopter had to build a credential store, with the obvious implementation putting a live
  token in the working tree where `git add` and validator commands can reach it.
- `merge-broker install-hooks` installs a pre-push guard that refuses direct pushes of
  implementation branches, with `MERGE_BROKER_ALLOW_DIRECT_PUSH=1` as the deliberate bypass. It
  refuses to run when the repository already has hooks that moving `core.hooksPath` would silently
  disable, and `--uninstall` reverses it.
- `examples/two-agents` is a runnable demonstration: two workers in parallel worktrees, one refused
  overlapping claim, four commits, one validated branch. It runs in CI as an acceptance test.
- Batch provenance manifests record the `history` mode used to assemble them, so a verifier knows
  whether submitted commits are traceable in the integrated history. Manifests written before this
  field are treated as `preserve`, which is what they were.

## 0.2.0 — Unreleased

Correctness pass ahead of the first public release. Everything below was found by reviewing the
package as an outside adopter would receive it, rather than as it is used in its home repository.

### Changed

- **Validators no longer run under the operator's login shell.** They previously ran under
  `$SHELL -lc`, which made every integration decision depend on whose machine assembled the batch:
  a non-POSIX `$SHELL` such as fish or nushell broke validation outright, and personal login
  profiles could silently reshape the result. Validators now run under `/bin/sh -c`
  (`%ComSpec% /d /s /c` on Windows), configurable with `validation.shell`. The environment still
  comes from the calling process, so PATH and toolchain managers keep working; a validator that
  needs more should set its own `env`.
- Auto-merge no longer decides by pattern-matching the GitHub CLI's prose. It queries
  `mergeStateStatus` and merges directly only when GitHub reports `CLEAN`. The previous English
  regular expression turned a clean pull request into a hard failure under a different `gh` version
  or locale.

### Added

- `merge-broker prune [--older-than <days>] [--dry-run]` retires completed tasks and batches into
  `<state>/archive/`. `state.json` is rewritten in full on every transaction, including heartbeats,
  so an unbounded history made routine operations progressively slower. A completed task that a
  retained task still depends on is never pruned: the scheduler cannot tell a pruned dependency from
  one that has never merged, and the dependent would wait forever.
- `merge-broker unlock [state|integration] [--force]` releases a lock left by a crashed process.
  A holder on another machine cannot be probed, so integration could previously stall for the full
  24-hour stale window with no recourse. Without `--force` the lock is released only when its owner
  is provably gone.
- `doctor` now reports lock state and warns when no validators are configured, which otherwise
  assembles batches without checking anything and says nothing about it.
- `validation.shell` configuration field and JSON-schema entry.

### Fixed

- One truncated line no longer makes the entire audit trail unreadable. `events` skips malformed
  records and reads a bounded tail instead of loading the whole file, and the active audit file is
  rotated into `<state>/archive/` once it grows large. Rotated segments are never deleted.
- The lease token is no longer passed to validator commands. Repository configuration is trusted to
  run commands, but no validator needs a worker credential that can submit or cancel on its behalf.
- A task with more commits than `scheduling.maxCommits` now reports that it can never be scheduled
  instead of repeating the same transient-looking deferral on every planning pass.

### Platform support

- CI now covers Ubuntu and macOS on Node 20 and 22. Windows runs as an informational job:
  the shell selection and command quoting differ there and are not yet a supported platform.

## 0.1.6 — Unreleased

- Added `--force` to `task cancel` and `task release`, so an integration owner can reclaim a lease
  whose one-time token was lost with its worker. Previously such a scope stayed locked until its TTL
  expired. Forced revocation is recorded in the audit stream with the holder it was taken from.

- Merged a published pull request directly when GitHub refuses to queue auto-merge because the pull
  request is already mergeable. A "clean" status means the required checks have passed, so the batch
  no longer stalls when checks finish before publication returns.
- Fixed cross-machine lock recovery. Liveness was probed with a process ID, but the state directory
  is shared across machines while process IDs are not, so one machine could reclaim a lock that
  another machine was actively holding. Owner records now carry a hostname: a crashed holder on this
  machine is reclaimed after a short grace period, and a holder elsewhere waits out the full stale
  timeout. Records written without a hostname keep the previous behaviour.

## 0.1.5 — Unreleased

- Added `publish.autoMerge` and `publish.mergeMethod`. The broker now asks GitHub to merge a
  published batch once required checks pass, so integration completes without a human step.
- Rejected the `publish.autoMerge` + `publish.draft` combination during configuration validation.
  GitHub can never merge a draft pull request, so the previous default silently stalled every batch.
- Changed the generated default to `publish.draft: false` with `publish.autoMerge: true`.
  Configurations written before this release keep auto-merge off until they opt in.
- Added `integration.refreshBase`, which fetches the remote base branch before a batch is cut.
  Batches were previously born behind the base branch and became unmergeable under
  "require branches to be up to date" protection.
- Reconciled pull requests that are closed without merging. The batch becomes `closed` and its tasks
  return to the queue instead of remaining `published` forever, which silently discarded the work.
- Limited failure blast radius: a cherry-pick or focused-validation failure now fails only the task
  responsible and returns its batch-mates to the queue. Authoritative failures still fail the batch.
- Added `integration.maxAttempts` to bound automatic re-queueing.
- Added committed batch-provenance manifests that bind a published integration
  branch to its base SHA, integrated parent, task receipts, and broker validators.
- Made provenance opt-in compatible for existing version-one configurations and
  enabled it by default for new installations.
- Added token-authenticated active-lease scope extension for coordinator adapters.

## 0.1.1 — Unreleased

- Separated the integration `baseRef` from the forge target `baseBranch` so passive local main branches cannot produce stale batches.

## 0.1.0 — Unreleased

- Added versioned repository configuration and generated agent instructions.
- Added atomic cross-worktree state, expiring leases, heartbeats, and audit events.
- Added immutable commit receipts with expected/actual path enforcement.
- Added dependency-aware, conflict-aware bounded batch scheduling.
- Added transactional Git worktree integration with cherry-pick provenance.
- Added focused and authoritative repository-defined validation.
- Added local branch, remote branch, and GitHub pull-request publication.
- Added explicit merge reconciliation and a polling broker service.
- Added local throughput, batch, and validation metrics.
- Added JSON CLI and exported Node API for adapters.
