import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { after, test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { build } from 'esbuild';
import { exportJWK, generateKeyPair, SignJWT } from 'jose';
import { convertV4MiniflareOptions, Miniflare } from 'miniflare';
import { accessContract } from './access-contract.ts';

const origin = 'https://taste.naufaldi.com';
const issuer = 'https://fixture.cloudflareaccess.com';
const { privateKey, publicKey } = await generateKeyPair('RS256');
const jwk = await exportJWK(publicKey);
const bundle = await build({
  stdin: { resolveDir: process.cwd(), contents: `
    import worker from './src/capture/worker.ts';
    export default { ...worker, async fetch(request, env, context) {
      if (new URL(request.url).pathname === '/tick') {
        await worker.scheduled?.({}, env, context);
        return new Response(null);
      }
      return worker.fetch(request, env, context);
    } };
  ` }, define: { PUBLIC_EDGE_PREVIEWS: 'true' }, write: false, bundle: true, format: 'esm', platform: 'browser',
});
const sources = new Map<string, () => Response | Promise<Response>>();
const visits: { url: string; headers: Pick<Headers, 'get'> }[] = [];
const photo = await readFile('public/thumbs/text-reveal.webp');
sources.set('https://example.org/photo', () => new Response(photo, { headers: { 'Content-Type': 'image/webp' } }));
const mf = new Miniflare(convertV4MiniflareOptions({
  modules: true, script: bundle.outputFiles[0].text, compatibilityDate: '2026-12-17',
  d1Databases: ['DB'], r2Buckets: ['MEDIA'],
  queueProducers: { PREVIEWS: 'previews' },
  queueConsumers: { previews: { maxBatchSize: 1, maxBatchTimeout: 0 } },
  serviceBindings: {
    ASSETS: request => {
      assert.equal(new URL(request.url).pathname, '/');
      return new Response('<html><head><title>Index</title></head><body><div class="hero">Public Index</div></body></html>', {
        headers: { 'Content-Type': 'text/html' },
      });
    },
  },
  outboundService(request) {
    if (request.url === `${issuer}/cdn-cgi/access/certs`) return Response.json({ keys: [jwk] });
    visits.push(request);
    return sources.get(request.url)?.() ?? new Response(null, { status: 403 });
  },
}));
after(() => mf.dispose());
const db = await mf.getD1Database('DB');
const bucket = await mf.getR2Bucket('MEDIA');
const sql = await readFile('migrations/0001_captures.sql', 'utf8') + await readFile('migrations/0002_chrome.sql', 'utf8')
  + await readFile('migrations/0003_previews.sql', 'utf8');
await db.batch(sql.split(';').filter(s => s.trim()).map(s => db.prepare(s)));
await db.prepare('INSERT INTO owner VALUES (1, ?, ?, ?)').bind(issuer, 'taste', 'owner').run();

async function signed(subject = 'owner', audience = 'taste') {
  return new SignJWT({}).setProtectedHeader({ alg: 'RS256' }).setSubject(subject)
    .setIssuer(issuer).setAudience(audience).setExpirationTime('5m').sign(privateKey);
}
const owner = { 'cf-access-jwt-assertion': await signed(), origin };
const bearer = (token?: string): Record<string, string> => token ? { authorization: `Bearer ${token}` } : {};
const send = (path: string, headers: Record<string, string>, body?: unknown, method = body ? 'POST' : 'GET') =>
  mf.dispatchFetch(`${origin}/api/${path}`, {
    method, headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body),
  });
type Receipt = { id: string; status: string; url: string; preview: string; version: number };
async function grant(via: string) {
  const response = await send('connections', owner, { via });
  assert.equal(response.status, 201);
  return response.json() as Promise<{ id: string; token: string }>;
}
const connection = await grant('dots');
const client = bearer(connection.token);
const link = { requestId: 'retry', kind: 'url', pageUrl: 'https://example.org/' };

const tick = () => mf.dispatchFetch(`${origin}/tick`);
async function waitForPreview(id: string, expected: string, attempts = 1) {
  for (let i = 0; i < 80; i++) {
    const item = await (await send(`captures/${id}`, owner)).json() as Receipt & {
      pageUrl: string; previewAttempts: number; previewReason: string;
    };
    if (item.preview === expected && item.previewAttempts === attempts && item.previewReason !== 'interrupted') return item;
    await delay(25);
  }
  assert.fail(`Preview did not reach ${expected}`);
}

test('a saved link returns pending before the queue stores a private preview on the same record', async () => {
  const pageUrl = 'https://example.org/design';
  sources.set(pageUrl, () => new Response('<meta property="og:image" content="/photo">', {
    headers: { 'Content-Type': 'text/html' },
  }));
  const saved = await send('captures', client, { ...link, pageUrl, requestId: 'preview' });
  const { id, preview } = await saved.json() as Receipt;
  assert.equal(preview, 'pending');
  assert.equal(visits.length, 0);
  await tick();
  assert.equal((await waitForPreview(id, 'ready')).pageUrl, pageUrl);
  assert.deepEqual(visits.map(r => r.url), [pageUrl, 'https://example.org/photo']);
  for (const request of visits) for (const key of ['authorization', 'cookie', 'cf-access-jwt-assertion']) {
    assert.equal(request.headers.get(key), null);
  }
  const path = `captures/${id}/media`;
  assert.equal((await send(path, client)).status, 403);
  assert.deepEqual(Buffer.from(await (await send(path, owner)).arrayBuffer()), photo);
  await send(`captures/${id}`, owner, undefined, 'DELETE');
  assert.equal((await bucket.list()).objects.length, 0);
});

async function addSource(name: string, respond: () => Response | Promise<Response>) {
  const pageUrl = `https://example.org/${name}`;
  sources.set(pageUrl, respond);
  const saved = await send('captures', owner, { ...link, pageUrl, requestId: name });
  assert.equal(saved.status, 201);
  return saved.json() as Promise<Receipt>;
}

test('refusals, private redirects and unsafe social images stop without a second request', async () => {
  const html = (body: string) => new Response(body, { headers: { 'content-type': 'text/html' } });
  const cases = [
    () => new Response(null, { status: 403 }),
    () => new Response(null, { status: 530 }),
    () => Response.redirect('https://[::ffff:127.0.0.1]/'),
    () => Response.redirect('http://169.254.169.254/'),
    () => html('<meta property="og:image" content="//host.local/image">'),
    () => html('<meta property="og:image" content="https://user:pass@example.org/">'),
    () => html('<meta property="og:image" content="/photo"><input type="password">'),
    () => new Response('<svg/>', { headers: { 'content-type': 'image/png' } }),
    () => new Response(new Uint8Array(524289), { headers: { 'content-type': 'text/html' } }),
  ];
  const start = visits.length;
  const records = await Promise.all(cases.map((respond, i) => addSource(`blocked-${i}`, respond)));
  await tick();
  for (const { id } of records) {
    const item = await waitForPreview(id, 'blocked');
    assert.ok(item.previewReason);
    assert.equal((await send(`captures/${id}/retry`, owner, {})).status, 409);
  }
  assert.equal(visits.length - start, cases.length);
});

test('three transient failures leave the link usable and only the owner can start a new cycle', async () => {
  let calls = 0;
  const { id } = await addSource('busy', () => {
    calls++;
    return new Response(null, { status: 503 });
  });
  for (let attempt = 1; attempt <= 3; attempt++) {
    await db.prepare('UPDATE captures SET preview_due = 0 WHERE id = ?').bind(id).run();
    await tick();
    const item = await waitForPreview(id, attempt === 3 ? 'failed' : 'pending', attempt);
    assert.equal(item.pageUrl, 'https://example.org/busy');
  }
  await tick();
  assert.equal(calls, 3);
  const path = `captures/${id}/retry`;
  assert.equal((await send(path, client, {})).status, 403);
  assert.equal((await send(path, { ...owner, origin: 'https://example.org' }, {})).status, 403);
  assert.equal((await send(path, owner, {})).status, 204);
  assert.equal((await send(path, owner, {})).status, 409);
  sources.set('https://example.org/busy', () => Response.redirect('https://example.org/photo'));
  await tick();
  await waitForPreview(id, 'ready');
  await send(`captures/${id}`, owner, undefined, 'DELETE');
});

test('a duplicate delivery and deletion during a fetch leave no record or orphan preview', { timeout: 5000 }, async () => {
  const started = Promise.withResolvers<void>();
  const resume = Promise.withResolvers<void>();
  let calls = 0;
  const { id } = await addSource('slow', async () => {
    calls++;
    started.resolve();
    await resume.promise;
    return new Response(photo, { headers: { 'content-type': 'image/webp' } });
  });
  await db.prepare("UPDATE captures SET preview_ticket = 'duplicate' WHERE id = ?").bind(id).run();
  const producer = await mf.getQueueProducer('PREVIEWS');
  const body = { id, ticket: 'duplicate' };
  await producer.sendBatch([{ body }, { body }]);
  await started.promise;
  assert.equal((await send(`captures/${id}`, owner, undefined, 'DELETE')).status, 204);
  resume.resolve();
  const barrier = await addSource('end', () => new Response(null, { status: 403 }));
  await tick();
  await waitForPreview(barrier.id, 'blocked');
  assert.equal(calls, 1);
  assert.equal((await send(`captures/${id}`, owner)).status, 404);
  assert.equal((await bucket.list()).objects.length, 0);
});

accessContract(token => send('captures', bearer(token), link), connection.token);

test('Chrome consent requires the owner, a fixed callback and one timely PKCE exchange', async () => {
  const verifier = randomBytes(32).toString('base64url');
  const challenge = createHash('sha256').update(verifier).digest('base64url');
  const state = randomBytes(32).toString('base64url');
  const path = `chrome/authorize?state=${state}&code_challenge=${challenge}&code_challenge_method=S256`;
  assert.equal((await send(path, {})).status, 401);
  assert.equal((await send(path, client, {})).status, 403);
  assert.equal((await send(path, { ...owner, origin: 'https://example.org' }, {})).status, 403);
  assert.equal((await send(path, { ...owner, 'cf-access-jwt-assertion': await signed('other') }, {})).status, 401);
  assert.equal((await send(path.replace('S256', 'plain'), owner, {})).status, 400);
  const manifest = JSON.parse(await readFile('extension/manifest.json', 'utf8'));
  const extension = createHash('sha256').update(Buffer.from(manifest.key, 'base64')).digest('hex')
    .slice(0, 32).replace(/./g, char => String.fromCharCode(97 + parseInt(char, 16)));
  async function approve() {
    const result = await mf.dispatchFetch(`${origin}/api/${path}&redirect_uri=https://example.org`, {
      headers: owner, method: 'POST', redirect: 'manual',
    });
    assert.equal(result.status, 303);
    const redirect = new URL(result.headers.get('location')!);
    assert.equal(redirect.origin, `https://${extension}.chromiumapp.org`);
    assert.equal(redirect.searchParams.get('state'), state);
    return redirect.searchParams.get('code');
  }
  const code = await approve();
  const exchange = (value: string | null, secret = verifier) => send('chrome/token', {}, { code: value, code_verifier: secret });
  assert.equal((await exchange(code, state)).status, 401);
  const results = await Promise.all([exchange(code), exchange(code)]);
  assert.deepEqual(results.map(r => r.status).sort(), [201, 401]);
  const grant = await results.find(r => r.status === 201)!.json() as { token: string; owner: string };
  assert.match(grant.owner, /^[a-f0-9]{64}$/);
  const renewed = await exchange(await approve(), verifier);
  assert.equal((await renewed.json() as { owner: string }).owner, grant.owner);
  const outstanding = await approve();
  await db.prepare("UPDATE owner SET subject = 'other'").run();
  try {
    assert.equal((await exchange(outstanding, verifier)).status, 401);
  } finally {
    await db.prepare("UPDATE owner SET subject = 'owner'").run();
  }
  assert.equal((await send('connection', bearer(grant.token))).status, 200);
  const expired = await approve();
  await db.prepare('UPDATE chrome_codes SET expires_at = 0').run();
  assert.equal((await exchange(expired)).status, 401);
});

test('a private receipt opens only for the owner and never changes the public Index', async () => {
  const saved = await send('captures', client, { ...link, requestId: 'receipt', pageUrl: 'https://example.org/notebook' });
  const { id, url } = await saved.json() as Receipt;
  for (const headers of [{}, client, { 'cf-access-jwt-assertion': await signed('other') }]) {
    const page = await mf.dispatchFetch(url, { headers });
    assert.equal(page.status, headers === client ? 403 : 401);
    assert.doesNotMatch(await page.text(), /notebook|data-receipt/);
  }
  const page = await mf.dispatchFetch(url, { headers: owner });
  assert.equal(page.status, 200);
  assert.equal(page.headers.get('Cache-Control'), 'private, no-store');
  assert.equal(page.headers.get('Referrer-Policy'), 'no-referrer');
  assert.match(page.headers.get('X-Robots-Tag')!, /noindex/);
  const html = await page.text();
  assert.ok(html.includes(`data-receipt="${id}"`));
  assert.doesNotMatch(html, /Public Index|notebook/);
  const index = await mf.dispatchFetch(origin);
  const publicHtml = await index.text();
  assert.match(publicHtml, /Public Index/);
  assert.doesNotMatch(publicHtml, /data-receipt|notebook/);
  const list = await (await send('captures', owner)).json() as { items: { id: string }[] };
  assert.ok(list.items.some(item => item.id === id));
  assert.equal((await send('captures', {})).status, 401);
  assert.equal((await send('captures', client)).status, 403);
});

test('only the configured owner can issue grants; revocation is isolated', async () => {
  for (const assertion of [await signed('other'), await signed('owner', 'other'), 'invalid']) {
    assert.equal((await send('connections', { ...owner, 'cf-access-jwt-assertion': assertion }, { via: 'chrome' })).status, 401);
  }
  assert.equal((await send('connections', { ...owner, origin: 'https://example.org' }, { via: 'chrome' })).status, 403);
  assert.equal((await send('connections', client, { via: 'chrome' })).status, 403);
  const other = await grant('chrome');
  assert.equal((await send(`connections/${other.id}`, owner, undefined, 'DELETE')).status, 204);
  assert.equal((await send('captures', bearer(other.token), link)).status, 401);
  assert.deepEqual(await (await send('connection', client)).json(), { via: 'dots', scopes: ['capture:create', 'capture:status'] });
  const bot = await grant('grok-bot');
  assert.equal((await send('connection', bearer(bot.token), undefined, 'DELETE')).status, 204);
  assert.equal((await send('connection', bearer(bot.token))).status, 401);
});

test('pending URL survives a failed preview, keeps request identity and respects study and photo URLs', async () => {
  const pick = { ...link, requestId: 'first', pageUrl: 'https://x.com/test/status/123/photo/2?utm_medium=x' };
  const first = await send('captures', client, pick);
  assert.equal(first.status, 201);
  const receipt = await first.json() as Receipt;
  assert.equal(receipt.preview, 'pending');
  assert.equal(receipt.url, `${origin}/captures/${receipt.id}`);
  const path = `captures/${receipt.id}`;
  await db.prepare("UPDATE captures SET preview = 'failed' WHERE id = ?").bind(receipt.id).run();
  const detail = await (await send(path, owner)).json() as { preview: string; via: string; pageUrl: string };
  assert.equal(detail.preview, 'failed');
  assert.equal(detail.pageUrl, 'https://x.com/test/status/123/photo/2');
  assert.equal(detail.via, 'dots');
  assert.deepEqual(await (await send(path, client)).json(), { id: receipt.id, preview: 'failed', version: 1 });
  const unrelated = await grant('grok-bot');
  assert.equal((await send(path, bearer(unrelated.token))).status, 404);
  assert.deepEqual(await (await send('captures', client, pick)).json(), receipt);
  assert.equal((await send('captures', client, { ...pick, title: 'changed' })).status, 409);
  const duplicate = await (await send('captures', client, { ...pick, requestId: 'another', pageUrl: detail.pageUrl })).json() as Receipt;
  assert.equal(duplicate.id, receipt.id);
  assert.equal(duplicate.status, 'already_saved');
  for (const suffix of ['3', '2?item=4']) {
    const item = await send('captures', client, { ...link, pageUrl: `https://x.com/test/status/123/photo/${suffix}`, requestId: crypto.randomUUID() });
    assert.equal(item.status, 201);
  }
  const study = await (await send('captures', client, { ...link, requestId: 'study', pageUrl: 'https://component.gallery/' })).json() as Receipt;
  assert.equal(study.url, `${origin}/source/component-gallery/`);
  assert.equal(study.status, 'already_saved');
});

test('replay keeps the destination from before a study catalog change', async () => {
  const pick = { ...link, requestId: 'catalog', pageUrl: 'https://component.gallery/' };
  await send('captures', client, pick);
  const oldId = crypto.randomUUID();
  await db.prepare(`UPDATE receipts SET capture_id = ?, status = 'saved', preview = 'pending'
    WHERE request_id = 'catalog'`).bind(oldId).run();
  const retry = await send('captures', client, pick);
  assert.deepEqual(await retry.json(), {
    id: oldId, status: 'saved', version: 1, preview: 'pending', url: `${origin}/captures/${oldId}`,
  });
});

test('concurrent picks, private media, preserved revisions and complete owner deletion', async () => {
  const pixels = [
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=',
  ];
  const pick = (index: number) => ({
    kind: 'image', requestId: crypto.randomUUID(), pageUrl: 'https://example.org/art',
    mediaUrl: 'https://example.org/file.png', image: { contentType: 'image/png', base64: pixels[index] },
  });
  await db.prepare(`CREATE TRIGGER interrupt BEFORE INSERT ON captures BEGIN SELECT RAISE(ABORT, 'offline'); END`).run();
  assert.equal((await send('captures', client, pick(0))).status, 503);
  await db.prepare('DROP TRIGGER interrupt').run();
  assert.equal((await bucket.list()).objects.length, 1);
  await db.prepare('UPDATE pending_uploads SET expires_at = 0').run();
  const simultaneous = await Promise.all([send('captures', client, pick(0)), send('captures', client, pick(0))]);
  assert.deepEqual(simultaneous.map(r => r.status).sort(), [200, 201]);
  const [a, b] = await Promise.all(simultaneous.map(r => r.json() as Promise<Receipt>));
  assert.equal(a.id, b.id);
  const changed = await (await send('captures', client, pick(1))).json() as Receipt;
  assert.equal(changed.status, 'version');
  assert.equal(changed.version, 2);
  assert.notEqual(changed.id, a.id);
  const { items } = await (await send('captures', owner)).json() as { items: { id: string }[] };
  for (const [index, id] of [a.id, changed.id].entries()) {
    assert.ok(items.some((item: { id: string }) => item.id === id));
    const path = `captures/${id}/media`;
    assert.equal((await send(path, {})).status, 401);
    assert.equal((await send(path, client)).status, 403);
    const media = await send(path, owner);
    assert.equal(media.headers.get('cache-control'), 'private, no-store');
    assert.equal(Buffer.from(await media.arrayBuffer()).toString('base64'), pixels[index]);
  }
  assert.equal((await send('captures', client)).status, 403);
  assert.equal((await send(`captures/${a.id}`, client, undefined, 'DELETE')).status, 403);
  assert.equal((await send(`captures/${a.id}`, owner, undefined, 'DELETE')).status, 204);
  for (const id of [a.id, changed.id]) assert.equal((await send(`captures/${id}`, owner)).status, 404);
  assert.equal((await bucket.list()).objects.length, 0);
});

test('untrusted fields, local targets and spoofed files cannot create records', async () => {
  const before = await db.prepare('SELECT count(*) AS n FROM captures').first();
  for (const fields of [
    { why: 'publish' }, { via: 'owner' }, { pageUrl: 'http://127.1' },
    { pageUrl: 'http://[::ffff:127.0.0.1]' }, { pageUrl: 'file:///tmp/test' },
    { kind: 'image', image: { contentType: 'image/jpeg', base64: 'dGVzdA==' } },
  ]) assert.equal((await send('captures', client, { ...link, ...fields, requestId: crypto.randomUUID() })).status, 400);
  assert.deepEqual(await db.prepare('SELECT count(*) AS n FROM captures').first(), before);
});
