import assert from 'node:assert/strict';
import test from 'node:test';
import { save, source } from '../../extension/capture.js';

const url = 'https://taste.naufaldi.com/captures/record';
const receipt = { id: 'record', status: 'saved', version: 1, preview: 'ready', url };

test('an existing study opens only at its matching Taste catalog path', async () => {
  const study = {
    ...receipt, status: 'already_saved', id: 'source/component-gallery',
    url: 'https://taste.naufaldi.com/source/component-gallery/',
  };
  const open = (data: typeof study, kind = 'url') =>
    save({ kind }, 'fixture', undefined, async () => Response.json(data));
  assert.deepEqual(await open(study), study);
  await assert.rejects(open(study, 'image'));
  for (const invalid of [
    { status: 'saved' }, { url: 'https://example.org/source/component-gallery/' },
    { id: 'source/other' }, { id: 'api/connection', url: 'https://taste.naufaldi.com/api/connection/' },
    { id: 'source/../admin', url: 'https://taste.naufaldi.com/source/../admin/' },
  ]) await assert.rejects(open({ ...study, ...invalid }));
});

test('expired access prompts Chrome sign-in and retries only the original pick once', async () => {
  let prompts = 0;
  const pick = { requestId: 'one', kind: 'image' };
  const calls: string[] = [];
  const result = await save(pick, 'old', async () => { prompts++; return 'new'; },
    async (target: string, options: RequestInit) => {
      assert.equal(target, 'https://taste.naufaldi.com/api/captures');
      assert.equal(options.credentials, 'omit');
      assert.equal(options.redirect, 'error');
      assert.deepEqual(JSON.parse(String(options.body)), pick);
      calls.push(new Headers(options.headers).get('authorization')!);
      return calls.length === 1 ? new Response(null, { status: 401 }) : Response.json(receipt, { status: 201 });
    });
  assert.equal(prompts, 1);
  assert.deepEqual(calls, ['Bearer old', 'Bearer new']);
  assert.deepEqual(result, receipt);
});

test('the clicked photo wins over a quoting post, surrounding links and timeline URLs', () => {
  const page = 'https://x.com/host/status/21';
  const timeline = 'https://x.com/home';
  const photo = 'https://x.com/artist/status/42/photo/3';
  const credit = { handle: '@artist', profileUrl: 'https://x.com/artist' };
  for (const address of [page, timeline, 'https://x.com/artist/status/42']) {
    assert.deepEqual(source(address, `${photo}?s=20`, [page]), { pageUrl: photo, credit });
  }
  assert.deepEqual(source(timeline, undefined, ['https://twitter.com/artist/status/42']), {
    pageUrl: 'https://x.com/artist/status/42', credit,
  });
  assert.deepEqual(source(timeline, undefined, [photo, page]), { pageUrl: timeline });
  assert.deepEqual(source(timeline, 'https://example.org/artist/status/42'), { pageUrl: timeline });
  assert.deepEqual(source('https://example.org', photo), { pageUrl: 'https://example.org' });
});

test('a repeated rejection, server error or invalid receipt cannot confirm a save', async () => {
  for (const status of [401, 403, 503, 200]) {
    let prompts = 0;
    await assert.rejects(save({}, 'old', async () => { prompts++; return 'new'; },
      async () => Response.json({ ...receipt, url: 'https://example.org/' }, { status })));
    assert.equal(prompts, status === 401 ? 1 : 0);
  }
});

test('an unlinked image inside a quoted post outranks the host photo page', async t => {
  const pageUrl = 'https://x.com/host/status/21/photo/1';
  const srcUrl = 'https://pbs.twimg.com/selected.png';
  const artist = 'https://x.com/artist/status/42';
  let onClick!: (info: object, tab: object) => Promise<void>;
  const picks: { pageUrl: string; credit: { handle: string } }[] = [];
  const noop = async () => {};
  const storage: Record<string, unknown> = { token: 'fixture', owner: 'fixture' };
  Object.assign(globalThis, { chrome: {
    runtime: { onInstalled: { addListener: noop }, onStartup: { addListener: noop }, onMessage: { addListener: noop } },
    alarms: { create: noop, clear: noop, onAlarm: { addListener: noop } },
    contextMenus: { onClicked: { addListener(listener: typeof onClick) { onClick = listener; } } },
    storage: { local: {
      setAccessLevel: noop, get: () => storage, getKeys: () => Object.keys(storage),
      set: (data: object) => Object.assign(storage, data), remove: (key: string) => delete storage[key],
    }, session: { set: noop } },
    scripting: { executeScript: async () => [{ result: [artist] }] },
    action: { setTitle: noop, openPopup: noop },
  } });
  t.after(() => { Reflect.deleteProperty(globalThis, 'chrome'); });
  t.mock.method(globalThis, 'fetch', async (target: string, init: RequestInit) => {
    if (target === srcUrl) return new Response('fixture', { headers: { 'Content-Type': 'image/png' } });
    picks.push(JSON.parse(String(init.body)));
    return Response.json(receipt, { status: 201 });
  });
  await import('../../extension/background.js');
  await onClick({ menuItemId: 'image', pageUrl, srcUrl }, { id: 3 });
  assert.equal(picks.length, 1);
  assert.equal(picks[0].pageUrl, artist);
  assert.equal(picks[0].credit.handle, '@artist');
});
