import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseStatus, unexpectedChanges } from './tree.mjs';

const EXPECTED = {
  files: new Set(['package.json', 'packages/miew/CHANGELOG.md']),
  prefixes: ['packages/miew/dist/'],
};
const status = (...entries) => `${entries.join('\0')}\0`;

test('parseStatus reads modified, untracked and deleted files', () => {
  const out = status(' M package.json', '?? notes.txt', ' D old.js', 'A  new file.js');

  assert.deepEqual(parseStatus(out), [
    { status: ' M', file: 'package.json' },
    { status: '??', file: 'notes.txt' },
    { status: ' D', file: 'old.js' },
    { status: 'A ', file: 'new file.js' },
  ]);
});

test('parseStatus skips the original path of a rename', () => {
  const out = status('R  b.js', 'a.js', ' M package.json');

  assert.deepEqual(parseStatus(out), [
    { status: 'R ', file: 'b.js' },
    { status: ' M', file: 'package.json' },
  ]);
});

test('parseStatus returns nothing for a clean tree', () => {
  assert.deepEqual(parseStatus(''), []);
});

test('unexpectedChanges accepts what prepare changes', () => {
  const out = status(
    ' M package.json',
    ' M packages/miew/CHANGELOG.md',
    ' M packages/miew/dist/Miew.js',
    '?? packages/miew/dist/Miew.min.js.LICENSE.txt',
    ' D packages/miew/dist/Miew.old.js',
  );

  assert.deepEqual(unexpectedChanges(out, EXPECTED), []);
});

test('unexpectedChanges flags stray untracked files and unrelated edits', () => {
  const out = status(
    ' M package.json',
    '?? scratch.txt',
    ' M packages/miew/src/index.js',
    '?? packages/miew/dist-backup/Miew.js',
  );

  assert.deepEqual(unexpectedChanges(out, EXPECTED).map((c) => c.file), [
    'scratch.txt',
    'packages/miew/src/index.js',
    'packages/miew/dist-backup/Miew.js',
  ]);
});

test('unexpectedChanges flags a rename out of an expected path', () => {
  const out = status('R  packages/miew/old-name.md', 'packages/miew/CHANGELOG.md');

  assert.deepEqual(unexpectedChanges(out, EXPECTED).map((c) => c.file), ['packages/miew/old-name.md']);
});

test('parseStatus keeps the first path intact when the output starts with a space', () => {
  // A worktree change that is not staged starts with a space: " M path". Trimming the output
  // before parsing would eat it and cut the first character of the path.
  assert.deepEqual(parseStatus(status(' M README.md')), [{ status: ' M', file: 'README.md' }]);
  assert.notDeepEqual(parseStatus(status(' M README.md').trim()), [{ status: ' M', file: 'README.md' }]);
});
