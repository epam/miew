#!/usr/bin/env node
/* eslint-disable no-console */
// Release helper for the Miew monorepo. See "Releasing a Version" in CONTRIBUTING.md.
//
//   node tools/release.mjs prepare <version>   bump versions, roll changelogs, rebuild miew/dist
//   node tools/release.mjs check [version]     verify that the tree is ready to be published
//   node tools/release.mjs publish [--otp <code>] [--dry-run]

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import { checkBanner } from './release/banner.mjs';
import { hasVersionSection, rollChangelog, unreleasedLinksTo } from './release/changelog.mjs';
import { unexpectedChanges } from './release/tree.mjs';
import {
  SEMVER,
  findVersionStrings,
  isVersionScanned,
  readPackageVersion,
  replaceVersionStrings,
  setPackageVersion,
} from './release/versions.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// The Yarn release pinned by `yarnPath` in .yarnrc.yml, started by node itself. This avoids the
// `yarn.cmd` shim on Windows, which cannot be spawned without a shell.
const YARN = { label: 'yarn', command: process.execPath, prefix: [path.join(ROOT, '.yarn/releases/yarn-3.6.3.cjs')] };
const GIT = { label: 'git', command: 'git', prefix: [] };

// All of them are released in lockstep. `publish` lists the ones that go to npm, in order:
// `miew-react` depends on `miew`, so `miew` has to be on the registry first.
const MANIFESTS = ['package.json', ...['miew', 'miew-react', 'miew-app'].map((p) => `packages/${p}/package.json`)];
const CHANGELOGS = ['miew', 'miew-react', 'miew-app'].map((p) => `packages/${p}/CHANGELOG.md`);
const PUBLISHED = ['miew', 'miew-react'];
const BUNDLES = ['Miew.js', 'Miew.min.js', 'Miew.module.js'].map((f) => `packages/miew/dist/${f}`);
const MIEW_DIR = path.join(ROOT, 'packages/miew');

const abs = (file) => path.join(ROOT, file);
// Keep the files as they are: changelogs and docs may have either line ending.
const read = (file) => fs.readFileSync(abs(file), 'utf8');
const write = (file, text) => fs.writeFileSync(abs(file), text);

class ReleaseError extends Error {}
const fail = (message) => { throw new ReleaseError(message); };

function run(program, args, { cwd = ROOT, env = {}, capture = false, allowFailure = false } = {}) {
  const shown = [program.label, ...args].join(' ');
  if (!capture) {
    console.log(`$ ${shown}`);
  }
  const result = spawnSync(program.command, [...program.prefix, ...args], {
    cwd,
    env: { ...process.env, ...env },
    encoding: 'utf8',
    stdio: capture ? ['ignore', 'pipe', 'pipe'] : 'inherit',
  });
  if (result.error) {
    fail(`cannot run "${shown}": ${result.error.message}`);
  }
  if (result.status !== 0 && !allowFailure) {
    fail(`"${shown}" failed with exit code ${result.status}${capture ? `\n${result.stderr}` : ''}`);
  }
  return result;
}

const git = (...args) => run(GIT, args, { capture: true }).stdout.trim();
// Not trimmed: a leading space is part of the first entry of `git status` output.
const gitRaw = (...args) => run(GIT, args, { capture: true }).stdout;

function trackedFiles() {
  return git('ls-files', '-z').split('\0').filter(Boolean);
}

function currentVersion() {
  const versions = new Map(MANIFESTS.map((file) => [file, readPackageVersion(read(file))]));
  const distinct = new Set(versions.values());
  if (distinct.size !== 1) {
    fail(`package versions differ:\n${[...versions].map(([f, v]) => `  ${f}: ${v}`).join('\n')}`);
  }
  return [...distinct][0];
}

function today() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function requireCleanTree(what) {
  const status = git('status', '--porcelain');
  if (status) {
    fail(`${what} requires a clean working tree, but there are changes:\n${status}`);
  }
}

function packedFiles(pkg) {
  const out = run(YARN, ['workspace', pkg, 'pack', '--dry-run', '--json'], { capture: true }).stdout;
  return out.split('\n').filter(Boolean)
    .map((line) => JSON.parse(line).location)
    .filter(Boolean);
}

// ---------------------------------------------------------------------------------------------

function prepare(version) {
  if (!version || !SEMVER.test(version)) {
    fail('usage: release.mjs prepare <version>, e.g. 0.13.0 (no leading "v")');
  }
  const previous = currentVersion();
  if (version === previous) {
    fail(`all packages are already at ${version}`);
  }
  requireCleanTree('prepare');

  // Validate everything that can fail before changing any file.
  const changelogs = CHANGELOGS.map((file) => {
    try {
      return { file, ...rollChangelog(read(file), { version, date: today() }) };
    } catch (e) {
      return fail(`${file}: ${e.message}`);
    }
  });

  console.log(`Preparing ${previous} -> ${version}\n`);

  MANIFESTS.forEach((file) => write(file, setPackageVersion(read(file), version)));
  console.log(`Set version in ${MANIFESTS.length} package.json files`);

  changelogs.forEach(({ file, text, empty }) => {
    write(file, text);
    console.log(`Rolled ${file}${empty ? '  <-- WARNING: [Unreleased] was empty' : ''}`);
  });

  trackedFiles().filter(isVersionScanned).forEach((file) => {
    const { text, count } = replaceVersionStrings(read(file), version);
    if (count > 0) {
      write(file, text);
      console.log(`Updated ${count} version string(s) in ${file}`);
    }
  });

  // The banner is stamped at build time, so the build has to follow the bump. Only NODE_ENV=production
  // gives the plain version, without the "+<date>.<hash>" suffix of development builds.
  console.log('\nRebuilding packages/miew/dist ...');
  run(YARN, ['run', 'build:js'], { cwd: MIEW_DIR, env: { NODE_ENV: 'production' } });
  run(YARN, ['run', 'build:css'], { cwd: MIEW_DIR, env: { NODE_ENV: 'production' } });
  run(YARN, ['run', 'dist'], { cwd: MIEW_DIR });

  console.log(`
Done. Nothing is committed. Next steps:
  1. Review the diff and write the changelog entries (git diff; each package's CHANGELOG.md).
  2. yarn ci
  3. yarn release:check
  4. git add -A && git commit -m "Release v${version}" and tag it:
     git tag -a v${version} -m "${version}"`);
}

function check(expected) {
  const version = currentVersion();
  if (expected && expected !== version) {
    fail(`expected version ${expected}, but the packages are at ${version}`);
  }
  const problems = [];
  const problem = (message) => problems.push(message);

  // `check` runs after `prepare` and `yarn ci`, before the release is committed, so the tree is dirty by
  // design. But only with the files the release is supposed to change: the runbook says `git add -A`,
  // so a stray file or an unrelated edit would end up in the release commit.
  const releaseFiles = {
    files: new Set([
      ...MANIFESTS,
      ...CHANGELOGS,
      ...trackedFiles().filter(isVersionScanned).filter((f) => findVersionStrings(read(f)).length > 0),
    ]),
    prefixes: ['packages/miew/dist/'],
  };
  unexpectedChanges(gitRaw('status', '--porcelain=v1', '-z', '-uall'), releaseFiles)
    .forEach(({ status, file }) => problem(`unexpected change in the working tree: ${status.trim() || '?'} ${file}`
      + ' (commit, revert or delete it before the release commit)'));

  CHANGELOGS.forEach((file) => {
    const text = read(file);
    if (!hasVersionSection(text, version)) {
      problem(`${file}: no section for ${version}`);
    } else if (!unreleasedLinksTo(text, version)) {
      problem(`${file}: [Unreleased] link does not compare against v${version}`);
    }
  });

  BUNDLES.forEach((file) => {
    if (!fs.existsSync(abs(file))) {
      problem(`${file} is missing (run: yarn release:prepare ${version})`);
      return;
    }
    const firstLine = read(file).split(/\r?\n/, 1)[0];
    const banner = checkBanner(firstLine, version);
    if (banner) {
      problem(`${file}: ${banner} (rebuild with NODE_ENV=production, see yarn release:prepare)`);
    }
  });

  // Anything left of the old version in the docs means prepare missed a spot.
  trackedFiles().filter(isVersionScanned).forEach((file) => {
    const stale = findVersionStrings(read(file))
      .filter((found) => found.version !== version)
      .map((found) => `${found.kind} still points at ${found.version}`);
    new Set(stale).forEach((message) => problem(`${file}: ${message}`));
  });

  PUBLISHED.forEach((pkg) => {
    const files = packedFiles(pkg);
    ['dist/', 'types/'].forEach((dir) => {
      if (!files.some((f) => f.startsWith(dir))) {
        problem(`${pkg}: the package would be published without ${dir} (run: yarn ci)`);
      }
    });
  });

  if (problems.length > 0) {
    fail(`not ready to release ${version}:\n${problems.map((p) => `  - ${p}`).join('\n')}`);
  }
  console.log(`OK: ready to release ${version}`);
  return version;
}

function publish(options) {
  if (options.otp !== undefined && !/^\d{6,10}$/.test(options.otp)) {
    fail('--otp must be the numeric one-time code from your authenticator');
  }
  // `yarn npm publish` packs the files on disk, so they have to be exactly what the tag contains.
  requireCleanTree('publish');
  const version = currentVersion();
  const tag = `v${version}`;

  const tagCommit = run(GIT, ['rev-parse', '--verify', '--quiet', `${tag}^{commit}`], {
    capture: true, allowFailure: true,
  }).stdout.trim();
  if (!tagCommit) {
    fail(`tag ${tag} does not exist; commit the release and tag it first`);
  }
  if (tagCommit !== git('rev-parse', 'HEAD')) {
    fail(`HEAD is not at ${tag}; check out the tag the release was made from`);
  }
  check(version);

  const commands = PUBLISHED.map((pkg) => {
    const args = ['workspace', pkg, 'npm', 'publish', '--access', 'public'];
    if (options.otp) {
      args.push('--otp', options.otp);
    }
    return args;
  });

  if (options.dryRun) {
    console.log('Dry run, would publish:');
    commands.forEach((args) => console.log(`  yarn ${args.join(' ').replace(/--otp \S+/, '--otp ******')}`));
    return;
  }
  commands.forEach((args) => run(YARN, args));
  console.log(`\nPublished ${PUBLISHED.join(', ')} ${version}. Now push the branch and the tag, then draft a GitHub release.`);
}

// ---------------------------------------------------------------------------------------------

function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      otp: { type: 'string' },
      'dry-run': { type: 'boolean', default: false },
    },
  });
  const [command, argument] = positionals;

  switch (command) {
    case 'prepare':
      return prepare(argument);
    case 'check':
      return check(argument);
    case 'publish':
      return publish({ otp: values.otp, dryRun: values['dry-run'] });
    default:
      return fail('usage: release.mjs <prepare <version> | check [version] | publish [--otp <code>] [--dry-run]>');
  }
}

try {
  main();
} catch (e) {
  if (!(e instanceof ReleaseError)) {
    throw e;
  }
  console.error(`\nerror: ${e.message}`);
  process.exitCode = 1;
}
