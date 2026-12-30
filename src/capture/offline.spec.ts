import assert from 'node:assert/strict';
import test from 'node:test';

test('offline Chrome gestures survive restart, pause on expiry and never cross owners', async t => {
  const owner = 'a'.repeat(64);
  const local: Record<string, unknown> = { token: 'original', owner };
  let result: { message: string; url?: string };
  let click!: (info: object, tab: object) => Promise<void>;
  let restart!: () => Promise<void>;
  let alarm!: (event: object) => Promise<void>;
  let message!: (action: string, sender: object) => void;
  let scheduled: string;
  const noop = async () => {};
  Object.assign(globalThis, { chrome: {
    runtime: {
      getURL: (path: string) => `chrome-extension://fixture/${path}`,
      onInstalled: { addListener: noop }, onMessage: { addListener(fn: typeof message) { message = fn; } },
      onStartup: { addListener(fn: typeof restart) { restart = fn; } },
    },
    alarms: {
      create: async (name: string) => { scheduled = name; }, clear: noop,
      onAlarm: { addListener(fn: typeof alarm) { alarm = fn; } },
    },
    contextMenus: { onClicked: { addListener(fn: typeof click) { click = fn; } } },
    storage: {
      local: {
        setAccessLevel: noop, getKeys: async () => Object.keys(local),
        get: async () => structuredClone(local),
        set: async (data: object) => Object.assign(local, structuredClone(data)),
        remove: async (keys: string | string[]) => { for (const key of [keys].flat()) delete local[key]; },
      },
      session: { set: async (data: { result: typeof result }) => { result = data.result; } },
    },
    action: { setTitle: noop, openPopup: noop },
  } });
  t.after(() => { Reflect.deleteProperty(globalThis, 'chrome'); });
  const pageUrl = 'https://example.org/reference';
  const srcUrl = 'https://example.org/pick.png';
  const attempts: string[] = [];
  let status = 0;
  const url = 'https://taste.naufaldi.com/captures/one';
  t.mock.method(globalThis, 'fetch', async (target: string, init: RequestInit) => {
    if (target === srcUrl) return new Response('pixels', { headers: { 'Content-Type': 'image/png' } });
    attempts.push(String(init.body));
    if (!status) throw new TypeError('Offline');
    return Response.json({ id: 'one', version: 1, status: 'saved', url }, { status });
  });
  await import('../../extension/background.js');
  await click({ menuItemId: 'image', pageUrl, srcUrl }, { id: 1 });
  assert.equal(result!.message, 'Waiting to send');
  assert.equal(attempts.length, 1);
  status = 401;
  await import('../../extension/background.js?restart');
  await restart();
  assert.equal(local.token, undefined);
  assert.match(result!.message, /sign in/i);
  await alarm({ name: scheduled! });
  assert.equal(attempts.length, 2);
  Object.assign(local, { token: 'other', owner: 'b'.repeat(64) });
  await restart();
  assert.equal(attempts.length, 2);
  Object.assign(local, { token: 'renewed', owner });
  status = 201;
  await restart();
  assert.deepEqual(attempts, Array(3).fill(attempts[0]));
  assert.equal(result!.url, url);
  await restart();
  assert.equal(attempts.length, 3);
  status = 503;
  await click({ menuItemId: 'url', pageUrl }, { id: 1, url: pageUrl });
  const pick = JSON.parse(attempts[3]);
  assert.deepEqual(pick, { kind: 'url', pageUrl, requestId: pick.requestId });
  assert.ok(pick.requestId);
  assert.notEqual(pick.requestId, JSON.parse(attempts[0]).requestId);
  status = 400;
  await alarm({ name: scheduled! });
  assert.equal(attempts[4], attempts[3]);
  assert.equal(result!.url, undefined);
  assert.match(result!.message, /couldn’t/i);
  await restart();
  assert.equal(attempts.length, 5);
  status = 0;
  await click({ menuItemId: 'url', pageUrl }, { id: 1 });
  message('disconnect', { url: 'chrome-extension://fixture/status.html' });
  await restart();
  assert.deepEqual(local, {});
  Object.assign(local, { token: 'other', owner: 'b'.repeat(64) });
  await restart();
  assert.equal(attempts.length, 6);
});
