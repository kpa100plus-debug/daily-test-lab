import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { LIVE_SERVICE_HOSTS, isLiveServiceHost } from '../src/site/assets/js/runtime-host.js';
import { getFirebaseServices } from '../src/site/assets/js/firebase-client.js';

test('only existing public hosts may contact live services; all QA/preview copies fail closed', () => {
  assert.deepEqual(LIVE_SERVICE_HOSTS, ['dtlabkr.dpdns.org', 'kpa100plus-debug.github.io']);
  for (const host of LIVE_SERVICE_HOSTS) assert.equal(isLiveServiceHost(host), true);
  for (const host of ['localhost', '127.0.0.1', '::1', '[::1]', 'preview.dtlabkr.dpdns.org',
    'foo.pages.dev', 'dtlabkr.dpdns.org.preview.invalid', 'example.com', '', null])
    assert.equal(isLiveServiceHost(host), false, String(host));
});

test('Firebase client blocks before any SDK import, even with the configured production keys', () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'location');
  try {
    for (const hostname of ['localhost','127.0.0.1','[::1]','dtlabkr-preview.example.net']) {
      Object.defineProperty(globalThis, 'location', { configurable: true, value: {hostname} });
      assert.throws(() => getFirebaseServices(), /disabled outside approved public hosts/);
    }
  } finally {
    if (previous) Object.defineProperty(globalThis, 'location', previous);
    else delete globalThis.location;
  }
});

test('visitor counter checks exact approved public hosts before the first fetch', async () => {
  const source = await readFile(new URL('../src/site/assets/js/app.js', import.meta.url), 'utf8');
  const fn = source.match(/async function updateVisitorCounts\(\) \{[\s\S]*?\n\}/)[0];
  let countCalls = 0;
  for (const hostname of ['localhost','127.0.0.1','preview.example.net']) {
    await runInNewContext(fn + '\nupdateVisitorCounts()', {
      isLiveServiceHost: () => isLiveServiceHost(hostname),
      document: {querySelector: () => ({})},
      fetchVisitorCount: async () => {countCalls++; return 1;},
      renderVisitorCount: () => {}, console
    });
  }
  assert.equal(countCalls, 0);
});
