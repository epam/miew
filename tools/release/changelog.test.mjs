import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rollChangelog, hasVersionSection, unreleasedLinksTo } from './changelog.mjs';

const RELEASE = { version: '0.13.0', date: '2026-12-01' };

const SAMPLE = [
  '# Changelog',
  '',
  '## [Unreleased]',
  '',
  '### Added',
  '',
  '- Add a thing.',
  '',
  '## [0.12.0] - 2026-06-09',
  '',
  '### Fixed',
  '',
  '- Fix a thing.',
  '',
  '[`thing`]: https://example.com/thing',
  '[Unreleased]: https://github.com/epam/miew/compare/v0.12.0...HEAD',
  '[0.12.0]: https://github.com/epam/miew/compare/v0.11.0...v0.12.0',
  '',
].join('\n');

test('rollChangelog releases the unreleased section', () => {
  const { text, previousTag, empty } = rollChangelog(SAMPLE, RELEASE);

  assert.equal(previousTag, 'v0.12.0');
  assert.equal(empty, false);
  assert.match(text, /## \[Unreleased\]\n\n## \[0\.13\.0\] - 2026-12-01\n\n### Added\n\n- Add a thing\./);
  assert.match(text, /^\[Unreleased\]: https:\/\/github\.com\/epam\/miew\/compare\/v0\.13\.0\.\.\.HEAD$/m);
  assert.match(text, /^\[0\.13\.0\]: https:\/\/github\.com\/epam\/miew\/compare\/v0\.12\.0\.\.\.v0\.13\.0$/m);
});

test('rollChangelog keeps the new link right under [Unreleased] and older ones intact', () => {
  const { text } = rollChangelog(SAMPLE, RELEASE);
  const footer = text.split('\n').filter((line) => /^\[(Unreleased|\d)/.test(line));

  assert.deepEqual(footer, [
    '[Unreleased]: https://github.com/epam/miew/compare/v0.13.0...HEAD',
    '[0.13.0]: https://github.com/epam/miew/compare/v0.12.0...v0.13.0',
    '[0.12.0]: https://github.com/epam/miew/compare/v0.11.0...v0.12.0',
  ]);
  assert.match(text, /\[`thing`\]: https:\/\/example\.com\/thing/);
});

test('rollChangelog reports an empty unreleased section', () => {
  const emptySample = SAMPLE.replace(/### Added\n\n- Add a thing\.\n\n/, '');
  const { empty } = rollChangelog(emptySample, RELEASE);

  assert.equal(empty, true);
});

test('rollChangelog keeps CRLF line endings', () => {
  const { text } = rollChangelog(SAMPLE.replace(/\n/g, '\r\n'), RELEASE);

  assert.ok(!/[^\r]\n/.test(text), 'lone LF found');
  assert.match(text, /## \[Unreleased\]\r\n\r\n## \[0\.13\.0\] - 2026-12-01/);
  assert.match(text, /compare\/v0\.13\.0\.\.\.HEAD\r\n\[0\.13\.0\]:/);
});

test('rollChangelog refuses to release the same version twice', () => {
  const once = rollChangelog(SAMPLE, RELEASE).text;

  assert.throws(() => rollChangelog(once, RELEASE), /already exists/);
});

test('rollChangelog fails on a malformed changelog', () => {
  assert.throws(() => rollChangelog('# Changelog\n', RELEASE), /Unreleased\]" heading/);
  assert.throws(
    () => rollChangelog('## [Unreleased]\n\n- x\n', RELEASE),
    /link not found/,
  );
});

test('hasVersionSection and unreleasedLinksTo inspect the result', () => {
  const { text } = rollChangelog(SAMPLE, RELEASE);

  assert.equal(hasVersionSection(SAMPLE, '0.13.0'), false);
  assert.equal(hasVersionSection(text, '0.13.0'), true);
  assert.equal(hasVersionSection(text, '0.13'), false);
  assert.equal(unreleasedLinksTo(SAMPLE, '0.13.0'), false);
  assert.equal(unreleasedLinksTo(text, '0.13.0'), true);
});
