import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkBanner, parseBannerVersion } from './banner.mjs';

const line = (version) => `/*! Miew - 3D Molecular Viewer v${version} Copyright (c) 2015-2026 EPAM Systems, Inc. */`;

test('parseBannerVersion extracts the version', () => {
  assert.equal(parseBannerVersion(line('0.13.0')), '0.13.0');
  assert.equal(parseBannerVersion(line('0.13.0+20261201.101010.abc1234-mod')), '0.13.0+20261201.101010.abc1234-mod');
});

test('parseBannerVersion returns null for other first lines', () => {
  assert.equal(parseBannerVersion('import x from "y";'), null);
  assert.equal(parseBannerVersion(''), null);
});

test('checkBanner accepts the exact release version', () => {
  assert.equal(checkBanner(line('0.13.0'), '0.13.0'), null);
});

test('checkBanner rejects development builds', () => {
  assert.match(checkBanner(line('0.13.0+20261201.101010.abc1234'), '0.13.0'), /expected v0\.13\.0/);
});

test('checkBanner rejects stale builds and missing banners', () => {
  assert.match(checkBanner(line('0.12.0'), '0.13.0'), /v0\.12\.0/);
  assert.match(checkBanner('!function(){}', '0.13.0'), /no version banner/);
});
