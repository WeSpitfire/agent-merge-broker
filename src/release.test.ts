import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { runCommand } from "./process.js";

const packageMetadata = JSON.parse(
  await readFile(new URL("../package.json", import.meta.url), "utf8"),
) as {
  version: string;
  engines: { node: string };
  scripts: Record<string, string>;
  files: string[];
  bin: Record<string, string>;
};
const action = await readFile(new URL("../verify/action.yml", import.meta.url), "utf8");
const readme = await readFile(new URL("../README.md", import.meta.url), "utf8");
const releaseGuide = await readFile(new URL("../docs/RELEASING.md", import.meta.url), "utf8");
const gettingStarted = await readFile(new URL("../docs/GETTING_STARTED.md", import.meta.url), "utf8");
const siteWorkflow = await readFile(new URL("../.github/workflows/site.yml", import.meta.url), "utf8");
const siteSync = await readFile(new URL("../site/sync-docs.mjs", import.meta.url), "utf8");
const ciWorkflow = await readFile(new URL("../.github/workflows/ci.yml", import.meta.url), "utf8");
const releaseWorkflow = await readFile(new URL("../.github/workflows/release.yml", import.meta.url), "utf8");
const verificationWorkflow = await readFile(new URL("../.github/workflows/verify.yml", import.meta.url), "utf8");

function workflowJob(workflow: string, name: string): string {
  const jobs = workflow.slice(workflow.indexOf("\njobs:\n") + 7);
  const start = jobs.indexOf(`  ${name}:\n`);
  assert.ok(start >= 0, `Missing workflow job: ${name}`);
  const block = jobs.slice(start);
  const next = /\n  [a-zA-Z][\w-]*:\n/u.exec(block);
  return next ? block.slice(0, next.index) : block;
}

test("release surfaces run the exact npm package version they advertise", () => {
  const version = packageMetadata.version.replaceAll(".", "\\.");
  assert.match(action, new RegExp(`\\r?\\n\\s+default: ${version}\\r?\\n`, "u"));
  assert.match(readme, new RegExp(`verify@v${version}`, "u"));
  assert.match(releaseGuide, new RegExp(`verify@v${version}`, "u"));
  // Every documented action reference must move with the release; an older action may not run.
  for (const [name, document] of [["README", readme], ["RELEASING", releaseGuide], ["GETTING_STARTED", gettingStarted]]) {
    for (const [reference] of document!.matchAll(/verify@v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?/gu)) {
      assert.equal(reference, `verify@v${packageMetadata.version}`, `${name} pins ${reference}`);
    }
  }
});

test("the provenance action runs a real package executable outside the checked-out change", () => {
  const invocation = /npx --yes --package "agent-merge-broker@\$\{AMB_VERSION\}" -- ([\w-]+) /u.exec(action);
  assert.ok(invocation, "The action must name the package and executable separately.");
  assert.ok(Object.hasOwn(packageMetadata.bin, invocation[1]!), `Unknown package executable: ${invocation[1]}`);
  // npx honors a project .npmrc and local node_modules from its working directory.
  assert.ok(action.indexOf('cd -- "${runner}"') < action.indexOf("npx --yes"));
  assert.match(action, /runner="\$\(mktemp -d "\$\{RUNNER_TEMP:-\/tmp\}\//u);
  assert.match(action, /args=\(-C "\$\{repository\}" verify-provenance /u);
  assert.match(action, /uses: actions\/setup-node@[0-9a-f]{40} # v\d+/u);
});

test("the README and getting started lead with one install and keep core under advanced options", () => {
  for (const document of [readme, gettingStarted]) {
    const [intro, advanced] = document.split(/^## Advanced options\r?$/mu);
    assert.equal(intro!.match(/^```bash\r?\n([\s\S]*?)\r?\n```/mu)?.[1], "npm install -g agent-merge-broker");
    assert.doesNotMatch(intro!, /agent-merge-broker-core/u);
    assert.match(advanced?.split(/^## /mu)[0] ?? "", /agent-merge-broker-core/u);
  }
});

test("the site redeploys when any canonical content source changes", () => {
  for (const source of ["site/**", "docs/**", "VISION.md", "ROADMAP.md", "SUPPORT.md", "package.json"]) {
    assert.match(siteWorkflow, new RegExp(`- ["']${source.replaceAll("*", "\\*")}["']`, "u"));
  }
  for (const source of ["VISION.md", "ROADMAP.md", "SUPPORT.md"]) {
    assert.match(siteSync, new RegExp(`from: ["']${source}["']`, "u"));
  }
});

test("synced site pages contain no repository-relative links that would be dead on the site", async (context) => {
  const output = await mkdtemp(path.join(tmpdir(), "merge-broker-site-sync-"));
  context.after(async () => await rm(output, { recursive: true, force: true }));
  const script = fileURLToPath(new URL("../site/sync-docs.mjs", import.meta.url));
  await runCommand(process.execPath, [script, output], { cwd: path.dirname(script) });
  const pages = await readdir(output);
  assert.ok(pages.length > 0);
  for (const page of pages) {
    const markdown = await readFile(path.join(output, page), "utf8");
    // VitePress fails the Pages build on a dead link. Every link must be absolute, site-rooted, or
    // an in-page anchor after sync-docs rewrites repository paths.
    const relative = [...markdown.matchAll(/\]\((?!https?:|\/|#|mailto:)([^)]+)\)/gu)].map((match) => match[1]);
    assert.deepEqual(relative, [], `${page} has repository-relative links`);
  }
});

test("site assets follow the configured Pages URL before activating a custom domain", () => {
  assert.match(siteWorkflow, /uses: actions\/configure-pages@v5\r?\n\s+id: pages/u);
  assert.match(siteWorkflow, /SITE_BASE: \$\{\{ steps\.pages\.outputs\.base_path \}\}\//u);
  assert.ok(siteWorkflow.indexOf("uses: actions/configure-pages@v5") < siteWorkflow.indexOf("- name: Build"));
});

test("CI and releases reuse a full OS and maintained-Node verification matrix", () => {
  assert.match(workflowJob(ciWorkflow, "verify"), /uses: \.\/\.github\/workflows\/verify\.yml/u);
  assert.match(workflowJob(ciWorkflow, "verify"), /revision: \$\{\{ github\.sha \}\}/u);
  assert.match(verificationWorkflow, /workflow_call:/u);
  assert.match(verificationWorkflow, /os: \[ubuntu-latest, macos-latest, windows-latest\]/u);
  assert.match(verificationWorkflow, /node: \[22, 24, 26\]/u);
  assert.match(verificationWorkflow, /ref: \$\{\{ inputs\.revision \}\}/u);
  assert.match(verificationWorkflow, /test "\$\(git rev-parse HEAD\)" = "\$EXPECTED_SHA"/u);
  assert.match(verificationWorkflow, /npm run verify/u);
  assert.match(verificationWorkflow, /node scripts\/update-schema-snapshots\.mjs --check/u);
  assert.match(verificationWorkflow, /npm run example:gate/u);
  assert.match(verificationWorkflow, /npm run test:package -- --pack-destination release-package --core-pack-destination release-core-package/u);
  assert.doesNotMatch(verificationWorkflow, /npm pack --dry-run|npm publish|id-token: write/u);
  assert.equal(packageMetadata.engines.node, ">=22");
});

test("Windows configures LF checkout before materializing generated schema fixtures", () => {
  assert.match(verificationWorkflow, /if: runner\.os == 'Windows'\r?\n\s+run: git config --global core\.autocrlf false/u);
  const configure = verificationWorkflow.indexOf("git config --global core.autocrlf false");
  const checkout = verificationWorkflow.indexOf("uses: actions/checkout@v4");
  assert.ok(configure >= 0 && configure < checkout, "Changing autocrlf after checkout cannot repair existing CRLF bytes.");
});

test("Windows checks native validator supervision before the complete verification suite", () => {
  const preflight = verificationWorkflow.indexOf("node --test --test-reporter=spec dist/process.test.js dist/execution-guard.test.js dist/validation.test.js");
  const complete = verificationWorkflow.indexOf("- run: npm run verify");
  assert.ok(preflight >= 0 && preflight < complete);
  assert.match(verificationWorkflow, /name: Verify Windows validator supervision early\r?\n\s+if: runner\.os == 'Windows'/u);
});

test("publication requires verification of the release event's immutable commit, not another main run", () => {
  const resolve = workflowJob(releaseWorkflow, "resolve");
  const verify = workflowJob(releaseWorkflow, "verify");
  const npm = workflowJob(releaseWorkflow, "npm");
  assert.match(resolve, /RELEASE_SHA: \$\{\{ github\.sha \}\}/u);
  assert.match(resolve, /test "\$resolved_sha" = "\$RELEASE_SHA"/u);
  assert.match(resolve, /test "\$RELEASE_TAG" = "v\$package_version"/u);
  assert.match(verify, /needs: resolve/u);
  assert.match(verify, /uses: \.\/\.github\/workflows\/verify\.yml/u);
  assert.match(verify, /revision: \$\{\{ needs\.resolve\.outputs\.sha \}\}/u);
  assert.match(npm, /needs: \[resolve, verify\]/u);
  assert.match(npm, /ref: \$\{\{ needs\.resolve\.outputs\.sha \}\}/u);
  assert.doesNotMatch(npm, /if:.*always\(/u);
  assert.doesNotMatch(releaseWorkflow, /workflow_run:|head_branch: main|gh run list/u);
});

test("npm publishes the tarball exercised by the matrix, with publishing authority confined to publishing jobs", () => {
  const npm = workflowJob(releaseWorkflow, "npm");
  assert.match(verificationWorkflow, /uses: actions\/upload-artifact@/u);
  assert.match(verificationWorkflow, /name: npm-package-\$\{\{ inputs\.revision \}\}/u);
  assert.match(npm, /uses: actions\/download-artifact@/u);
  assert.match(npm, /name: npm-package-\$\{\{ needs\.resolve\.outputs\.sha \}\}/u);
  assert.match(npm, /node scripts\/verify-release-artifact\.mjs release-package "\$EXPECTED_SHA" "\$RELEASE_VERSION"/u);
  assert.match(npm, /npm publish "\.\/release-package\/agent-merge-broker-\$RELEASE_VERSION\.tgz" --provenance --access public/u);
  assert.match(npm, /npm install -g npm@12\.0\.2/u);
  assert.match(npm, /id-token: write/u);
  assert.doesNotMatch(releaseWorkflow.slice(0, releaseWorkflow.indexOf("\njobs:\n")), /id-token: write/u);
  assert.ok(packageMetadata.scripts["test:package"]?.includes("scripts/packaged-smoke.mjs"));
  assert.ok(packageMetadata.files.includes("!dist/test-support/**"));
});

test("core publication is opt-in and independent of the existing full-package publisher", () => {
  const npm = workflowJob(releaseWorkflow, "npm");
  const core = workflowJob(releaseWorkflow, "npm-core");
  assert.doesNotMatch(npm, /PUBLISH_CORE_PACKAGE|needs:.*npm-core/u);
  assert.match(core, /if: vars\.PUBLISH_CORE_PACKAGE == 'true'/u);
  assert.match(core, /needs: \[resolve, verify\]/u);
  assert.match(core, /ref: \$\{\{ needs\.resolve\.outputs\.sha \}\}/u);
  assert.match(core, /test "\$\(git rev-parse HEAD\)" = "\$EXPECTED_SHA"/u);
  assert.match(core, /test "\$RELEASE_VERSION" = "\$package_version"/u);
  assert.match(core, /npm install -g npm@12\.0\.2/u);
  assert.match(core, /id-token: write/u);
  assert.doesNotMatch(core, /if:.*always\(|npm pack|npm run build/u);
  assert.doesNotMatch(releaseWorkflow, /\n\s+(?:NODE_AUTH_TOKEN|NPM_TOKEN):/u);
  assert.match(verificationWorkflow, /name: npm-core-package-\$\{\{ inputs\.revision \}\}/u);
  assert.match(verificationWorkflow, /release-core-package\/\*\.tgz\r?\n\s+release-core-package\/package-integrity\.json/u);
  assert.match(core, /name: npm-core-package-\$\{\{ needs\.resolve\.outputs\.sha \}\}/u);
  assert.match(core, /path: release-core-package/u);
  assert.match(core, /node scripts\/verify-release-artifact\.mjs release-core-package "\$EXPECTED_SHA" "\$RELEASE_VERSION" agent-merge-broker-core/u);
  assert.match(core, /npm publish "\.\/release-core-package\/agent-merge-broker-core-\$RELEASE_VERSION\.tgz" --provenance --access public/u);
});

test("release candidates use next and contradictory release metadata cannot publish", async () => {
  const script = fileURLToPath(new URL("../scripts/release-channel.mjs", import.meta.url));
  const channel = async (version: string, prerelease: string) => await runCommand(
    process.execPath, [script, version, prerelease], { cwd: path.dirname(script), allowFailure: true },
  );
  for (const [version, prerelease, expected] of [
    ["0.17.0", "false", "latest"],
    ["1.0.0", "false", "latest"],
    ["1.0.0-rc.1", "true", "next"],
    ["1.0.0-beta.2", "true", "next"],
  ]) {
    const result = await channel(version!, prerelease!);
    assert.equal(result.exitCode, 0, result.stderr);
    assert.equal(result.stdout.trim(), expected);
  }
  for (const [version, prerelease] of [
    ["1.0.0-rc.1", "false"], ["1.0.0", "true"], ["1.0.0", ""],
    ["1.0.0-rc.01", "true"], ["01.0.0", "false"], ["1.0.0+build", "false"],
    ["1.0.0\n", "false"], ["not-a-version", "false"],
  ]) {
    const result = await channel(version!, prerelease!);
    assert.notEqual(result.exitCode, 0, `${version} / ${prerelease} must be refused`);
    assert.equal(result.stdout, "");
  }
  const resolve = workflowJob(releaseWorkflow, "resolve");
  assert.match(resolve, /RELEASE_PRERELEASE: \$\{\{ github\.event\.release\.prerelease \}\}/u);
  assert.match(resolve, /node scripts\/release-channel\.mjs "\$package_version" "\$RELEASE_PRERELEASE"/u);
  assert.match(resolve, /channel: \$\{\{ steps\.release\.outputs\.channel \}\}/u);
  for (const name of ["npm", "npm-core"]) {
    const publisher = workflowJob(releaseWorkflow, name);
    assert.match(publisher, /NPM_DIST_TAG: \$\{\{ needs\.resolve\.outputs\.channel \}\}/u);
    assert.match(publisher, /npm publish .* --tag "\$NPM_DIST_TAG"/u);
  }
});

test("release artifact verification rejects changed bytes and a different source commit", async (context) => {
  const directory = await mkdtemp(path.join(tmpdir(), "merge-broker-release-artifact-"));
  context.after(async () => { await rm(directory, { recursive: true, force: true }); });
  const filename = `agent-merge-broker-${packageMetadata.version}.tgz`;
  const tarball = path.join(directory, filename);
  const bytes = Buffer.from("fixture package bytes");
  const sha = "a".repeat(40);
  await writeFile(tarball, bytes);
  await writeFile(path.join(directory, "package-integrity.json"), JSON.stringify({
    schemaVersion: 1,
    name: "agent-merge-broker",
    version: packageMetadata.version,
    sourceRevision: sha,
    filename,
    sha256: createHash("sha256").update(bytes).digest("hex"),
  }));
  const verifier = fileURLToPath(new URL("../scripts/verify-release-artifact.mjs", import.meta.url));
  const verify = async (revision = sha) => await runCommand(process.execPath, [verifier, directory, revision, packageMetadata.version], {
    cwd: directory,
    allowFailure: true,
  });
  assert.equal((await verify()).exitCode, 0);
  const wrongSource = await verify("b".repeat(40));
  assert.notEqual(wrongSource.exitCode, 0);
  assert.match(wrongSource.stderr, /different commit/u);
  await writeFile(tarball, "changed package bytes");
  const changed = await verify();
  assert.notEqual(changed.exitCode, 0);
  assert.match(changed.stderr, /differs from the bytes/u);
});

test("core artifact verification binds the allowed package identity and exact directory contents", async (context) => {
  const directory = await mkdtemp(path.join(tmpdir(), "merge-broker-core-release-artifact-"));
  context.after(async () => { await rm(directory, { recursive: true, force: true }); });
  const name = "agent-merge-broker-core";
  const filename = `${name}-${packageMetadata.version}.tgz`;
  const bytes = Buffer.from("fixture core package bytes");
  const sha = "c".repeat(40);
  const manifest = {
    schemaVersion: 1,
    name,
    version: packageMetadata.version,
    sourceRevision: sha,
    filename,
    sha256: createHash("sha256").update(bytes).digest("hex"),
  };
  const manifestPath = path.join(directory, "package-integrity.json");
  await writeFile(path.join(directory, filename), bytes);
  await writeFile(manifestPath, JSON.stringify(manifest));
  const verifier = fileURLToPath(new URL("../scripts/verify-release-artifact.mjs", import.meta.url));
  const verify = async (expectedName?: string) => await runCommand(process.execPath, [
    verifier, directory, sha, packageMetadata.version, ...(expectedName ? [expectedName] : []),
  ], { cwd: directory, allowFailure: true });

  assert.equal((await verify(name)).exitCode, 0);
  const fullDefault = await verify();
  assert.notEqual(fullDefault.exitCode, 0);
  assert.match(fullDefault.stderr, /different package/u);
  const unknownPackage = await verify("unrelated-package");
  assert.notEqual(unknownPackage.exitCode, 0);
  assert.match(unknownPackage.stderr, /allowed release package/u);

  await writeFile(manifestPath, JSON.stringify({ ...manifest, name: "agent-merge-broker" }));
  const wrongPackage = await verify(name);
  assert.notEqual(wrongPackage.exitCode, 0);
  assert.match(wrongPackage.stderr, /different package/u);
  await writeFile(manifestPath, JSON.stringify(manifest));

  await writeFile(path.join(directory, "unexpected.tgz"), "unverified package");
  const extraFile = await verify(name);
  assert.notEqual(extraFile.exitCode, 0);
  assert.match(extraFile.stderr, /exactly one verified package/u);
});
