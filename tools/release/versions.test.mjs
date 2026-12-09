import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  SEMVER,
  findVersionStrings,
  isVersionScanned,
  readPackageVersion,
  replaceVersionStrings,
  setPackageVersion,
} from './versions.mjs';

test('SEMVER accepts release and prerelease versions only', () => {
  assert.ok(SEMVER.test('0.13.0'));
  assert.ok(SEMVER.test('1.0.0-rc.1'));
  assert.ok(!SEMVER.test('v0.13.0'));
  assert.ok(!SEMVER.test('0.13'));
  assert.ok(!SEMVER.test('0.13.0+build'));
});

test('setPackageVersion changes only the top-level version and keeps formatting', () => {
  const text = '{\n  "name": "miew",\n  "version": "0.12.0",\n  "dependencies": {\n    "three": "0.153.0"\n  }\n}\n';
  const out = setPackageVersion(text, '0.13.0');

  assert.equal(out, text.replace('"version": "0.12.0"', '"version": "0.13.0"'));
  assert.equal(readPackageVersion(out), '0.13.0');
});

test('setPackageVersion preserves CRLF line endings', () => {
  const text = '{\r\n  "version": "0.12.0"\r\n}\r\n';

  assert.equal(setPackageVersion(text, '0.13.0'), '{\r\n  "version": "0.13.0"\r\n}\r\n');
});

test('setPackageVersion fails without a version field', () => {
  assert.throws(() => setPackageVersion('{ "name": "x" }', '1.0.0'), /not found/);
});

test('replaceVersionStrings updates unpkg links and exact pins', () => {
  const text = [
    '<script src="https://unpkg.com/miew@0.12.0/dist/Miew.min.js"></script>',
    '<link href="https://unpkg.com/miew@0.12.0/dist/Miew.min.css">',
    '"miew": "0.12.0",',
    '"miew": "0.12.0"',
  ].join('\n');
  const { text: out, count } = replaceVersionStrings(text, '0.13.0');

  assert.equal(count, 4);
  assert.equal(out, text.replaceAll('0.12.0', '0.13.0'));
});

test('replaceVersionStrings leaves ranges, workspace links and other packages alone', () => {
  const text = [
    '"miew": "workspace:^"',
    '"miew": "^0.12.0"',
    '"three": "0.153.0"',
    'https://unpkg.com/three@0.153.0/build/three.min.js',
    'https://unpkg.com/lodash@^4.18.1/lodash.js',
  ].join('\n');
  const { text: out, count } = replaceVersionStrings(text, '0.13.0');

  assert.equal(count, 0);
  assert.equal(out, text);
});

test('replaceVersionStrings counts only real changes', () => {
  const { count } = replaceVersionStrings('https://unpkg.com/miew@0.13.0/dist/Miew.min.js', '0.13.0');

  assert.equal(count, 0);
});

test('findVersionStrings reports what is pinned', () => {
  const found = findVersionStrings('unpkg.com/miew@0.12.0/dist/a.js and "miew": "0.11.1"');

  assert.deepEqual(found, [
    { kind: 'unpkg link', version: '0.12.0' },
    { kind: 'dependency pin', version: '0.11.1' },
  ]);
});

test('isVersionScanned skips generated and historical files', () => {
  assert.ok(isVersionScanned('README.md'));
  assert.ok(isVersionScanned('packages/miew/docs/tutorials/embed.md'));
  assert.ok(isVersionScanned('packages/miew/examples/api.html'));
  assert.ok(!isVersionScanned('packages/miew/CHANGELOG.md'));
  assert.ok(!isVersionScanned('packages/miew/dist/Miew.js'));
  assert.ok(!isVersionScanned('packages/miew/dist/Miew.js.map'));
  assert.ok(!isVersionScanned('tools/release/versions.test.mjs'));
  assert.ok(!isVersionScanned('yarn.lock'));
  assert.ok(!isVersionScanned('.yarn/plugins/@yarnpkg/plugin-version.cjs'));
  assert.ok(!isVersionScanned('README.png'));
});
