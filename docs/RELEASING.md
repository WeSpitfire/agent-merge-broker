# Releasing

For `1.0.0`, go directly through the protected pull request and stable GitHub release workflow.
The [1.0 release record](https://github.com/WeSpitfire/agent-merge-broker/blob/main/docs/acceptance/1.0.0.md)
tracks verification and publication separately for `agent-merge-broker` and
`agent-merge-broker-core`. Both jobs use the same immutable Git tag. Each package needs its
own npm trusted publisher.

## Repository prerequisites

1. Protect `main` and require CI, authoritative repository validation, and the provenance verifier
   where the broker is enforced.
   Require every `verify / verify (<os>, <node>)` check in the nine-lane matrix before merging.
2. Keep npm trusted publishing scoped to this repository and `release.yml`.
3. Enable GitHub private vulnerability reporting and periodically test the reporting link in
   `docs/SECURITY.md`.
4. Keep integration signing keys and forge credentials out of worker environments.

## Release verification

The release workflow verifies the Git tag matches `v<package version>` and resolves to the
release event's commit SHA. It runs the shared CI workflow again on that exact revision.

The shared matrix runs Node.js 22, 24, and 26 on Linux, macOS, and Windows. Every lane installs locked
dependencies, runs the full verification suite and both local examples, checks immutable schemas,
and installs both npm tarballs in separate clean consumers. Tests cover exports, types, CLI aliases,
initialization assets, portable forge fixtures, and process interruption and restart.

The Ubuntu/Node 24 lane uploads each tested tarball and its integrity manifest containing source
SHA, version, filename, and SHA-256. Both publishing jobs require the entire matrix to pass.
Each job checks out the verified revision, checks its manifest and tarball digest, and publishes
the downloaded bytes with npm provenance using the workflow's identity token.

Use an explicitly local path such as `./release-package/agent-merge-broker-<version>.tgz` for
`npm publish`. A bare relative path can be interpreted as GitHub shorthand. The packaging test
runs a publish dry run against each tarball before either publishing job starts.

### Full and core packages

The full package tests include MCP startup. Core tests exercise the shared CLI and API without
installing the MCP SDK. Packaging checks enforce size limits and exclude debug maps, guides, and
examples. To produce separate tarballs and integrity manifests, run the packaging test.

```bash
npm run test:package -- --pack-destination release-package --core-pack-destination release-core-package
```

The `npm` job uses `npm-package-<source SHA>`. The `npm-core` job uses
`npm-core-package-<source SHA>` and runs only when `PUBLISH_CORE_PACKAGE=true`.
These jobs publish independently. A skipped or failed core job leaves the full package eligible
for publication. Check both outcomes before announcing availability.

For a local core tarball, run `npm run pack:core -- --pack-destination <emptydirectory>` with an
empty destination. This skips the release integrity manifest. Use `test:package` above when
verifying both packages.

### First core publication

A maintainer published the [verified core RC2 artifact](https://github.com/WeSpitfire/agent-merge-broker/blob/main/docs/acceptance/2026-09-29-rc2.md)
manually. It carries a registry signature and lacks workflow provenance. Do not republish that
version.

Check the core trusted publisher from a maintainer session with npm 11.15 or later before cutting the
release. The repository variable only starts the job. It cannot grant npm permission.

```bash
npm trust list agent-merge-broker-core
```

Confirm GitHub Actions, `WeSpitfire/agent-merge-broker`, `release.yml`, no environment
restriction, and permission for direct `npm publish`. A 401 means the session cannot read
the setting. If a new connection is needed, wait until the release is ready. npm requires
the first successful publish [within two days of setup](https://docs.npmjs.com/trusted-publishers/#trusted-publisher-configuration-expiry).
Replace an expired connection before publishing core. If only one package reaches npm, record
that result and retry only the unsuccessful job with its original verified artifact.

See npm's [trusted publishing guide](https://docs.npmjs.com/trusted-publishers/) and
[trust configuration](https://docs.npmjs.com/cli/v11/commands/npm-trust/). Do not add a fallback
`NPM_TOKEN` to the repository. Until trusted publishing is configured and a workflow-published core
version is verified, docs must not claim provenance for core.

## Release procedure

1. Update `CHANGELOG.md` and remove the `Unreleased` marker for the target version.
2. Update the root package version and lockfile together with
   `npm version 1.0.0 --no-git-tag-version` for this release. Core inherits the same version.
   Match the composite action default and documented action references to that version.
3. Build and run `npm run verify`, `npm run example`, `npm run example:gate`,
   `npm run test:package`, and `node scripts/update-schema-snapshots.mjs --check`. Run production
   dependency audits for both the package and documentation site and build the site after syncing
   its canonical documents.
4. Merge the release pull request through protected `main` after all nine checks pass.
5. Create the GitHub release at the merged revision with tag `v1.0.0`. Leave the prerelease
   flag off so both jobs target npm `latest`.

Publishing the GitHub release invokes the complete matrix. Claim npm availability for each
package only after its publication has been verified.

After publication, check each package's exact version and `latest` tag. Compare the registry
tarball's SHA-256 with its release manifest. Verify npm provenance identifies the package,
downloaded bytes, source repository, release workflow, tag, and commit. Treat `gitHead` as
optional metadata. Record each result separately, then update verified install pins in Getting
started and release status in Compatibility and Roadmap. The homepage copies the standard install
command from Getting started and reads the version badge from the pin under Advanced options.

The composite action is documented with the same exact release tag, for example
`WeSpitfire/agent-merge-broker/verify@v1.0.0` once published. Do not document a floating major tag unless that tag
actually exists and is maintained deliberately.

Do not reuse or move a published version tag. If a release is incorrect, deprecate it and publish a corrected patch version.

### Release candidates

For future prereleases, use a prerelease version and mark its GitHub release as a prerelease.
The release resolver checks both pieces of metadata before authorizing publication.
Prereleases publish to npm's `next` dist-tag, and normal versions publish to `latest`. A missing or
contradictory prerelease flag fails the release. Release versions with SemVer build metadata are
not accepted, so the package version and immutable Git tag remain unambiguous.

Both packages use the same resolved channel. Verify both dist-tags after publication.

### 1.0 acceptance evidence

The [roadmap](../ROADMAP.md#conditions-for-10) defines the supported scope. Record the
stable source SHA, all nine verification lanes, both installed tarballs, public contracts,
released-format migrations, and recovery after interrupted validation, publication, and
authorization. Record clean installation, upgrade, continuation, and backup restoration for
each supported starting version. Identify the tested artifacts by digest and repeat affected
checks if the release bytes differ.

The 2026-12-31 UTC release decision carries forward the
[protected GitHub trial on RC2](https://github.com/WeSpitfire/agent-merge-broker/blob/main/docs/acceptance/2026-09-29-rc2-live-github.md)
for the unchanged Coordinate workflow. That run exercised two workers, rejection and correction,
exact approval, protected publication, merge, restart, and reconciliation. It used the published
RC2 CLI and action. The stable packages still require their own matrix and publication checks.

An [external walkthrough](https://github.com/WeSpitfire/agent-merge-broker/blob/main/docs/acceptance/ADOPTER-TRIAL.md)
is optional feedback. Stable publication requires no independent adopter sign-off.
Any additional live trial needs explicit authorization for the disposable repository, credentials,
pushes, pull requests, and merges. Use synthetic content only.

## Schema compatibility

Root schema files retain their historical aliases. Immutable packaged snapshots use fingerprinted
URN identities, mapped by `schemas/identities.json`. When changing a schema, run the build and
`node scripts/update-schema-snapshots.mjs --write`, commit the new snapshot and mapping, and retain
all previous snapshots. The generator refuses to overwrite a changed immutable snapshot. These
URNs identify content. Consumers should
pin a released package version or Git commit when retrieving the files.
