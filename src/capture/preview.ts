import type { MessageBatch } from '@cloudflare/workers-types';
import ipaddr from 'ipaddr.js';
import { canonical, imageMatches, Invalid } from './input';
import { discard, stage } from './store';

declare const HTMLRewriter: typeof import('@cloudflare/workers-types').HTMLRewriter;
declare const Response: typeof import('@cloudflare/workers-types').Response;
declare const PUBLIC_EDGE_PREVIEWS: boolean;

type Job = { id: string; ticket: string };
const pending = "deleting = 0 AND preview = 'pending'";
const lease = 120_000;

export async function scheduled(_: unknown, { DB, PREVIEWS }: Env) {
  if (!PUBLIC_EDGE_PREVIEWS) return;
  const now = Date.now();
  const jobs = await DB.prepare(`UPDATE captures SET
    preview_ticket = lower(hex(randomblob(16))), preview_due = ?,
    preview = CASE WHEN preview_attempts >= 3 THEN 'failed' ELSE 'pending' END
    WHERE id IN (SELECT id FROM captures WHERE ${pending} AND preview_due <= ? ORDER BY preview_due LIMIT 25)
    RETURNING id, preview_ticket AS ticket, preview`)
    .bind(now + lease, now).all<Job & { preview: string }>();
  const messages = [];
  for (const { id, ticket, preview } of jobs.results) {
    if (preview === 'pending') messages.push({ body: { id, ticket } });
  }
  if (messages.length) await PREVIEWS.sendBatch(messages);
}

export async function retry({ DB }: Env, id: string) {
  const result = await DB.prepare(`UPDATE captures SET preview = 'pending', preview_due = 0,
    preview_attempts = 0, preview_ticket = NULL, preview_reason = NULL
    WHERE id = ? AND deleting = 0 AND preview = 'failed' AND json_extract(metadata, '$.kind') = 'url'`)
    .bind(id).run();
  if (!result.meta.changes) throw new Invalid(409);
}

class Blocked extends Error {}

function target(value: string, base?: URL) {
  const url = URL.parse(value, base);
  if (!url || url.href.length > 4096 || url.port || ipaddr.isValid(url.hostname.replace(/^\[|\]$/g, ''))
    || !/^[a-z0-9.-]+$/i.test(url.hostname) || url.hostname.endsWith('.')) throw new Blocked('unsafe_target');
  try {
    canonical(url.href);
  } catch {
    throw new Blocked('unsafe_target');
  }
  return url;
}

async function download(url: URL, signal: AbortSignal) {
  for (let hop = 0; hop <= 3; hop++) {
    const response = await fetch(url, { redirect: 'manual', signal, headers: { 'User-Agent': 'TastePreview/1.0' } });
    const location = response.headers.get('location');
    if (response.status >= 300 && response.status < 400 && location) {
      await response.body?.cancel();
      url = target(location, url);
      continue;
    }
    if (response.status !== 200 || !response.body) {
      await response.body?.cancel();
      if (response.status === 408 || response.status === 429 || (response.status >= 500 && response.status !== 530)) {
        throw new Error();
      }
      throw new Blocked('refused');
    }
    const type = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase() ?? '';
    const limit = type === 'text/html' ? 512 * 1024 : 4 * 1024 * 1024;
    const reader = response.body.getReader();
    const bytes = new Uint8Array(limit);
    let length = 0;
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      if (length + value.byteLength > limit) {
        await reader.cancel();
        throw new Blocked('too_large');
      }
      bytes.set(value, length);
      length += value.byteLength;
    }
    return { url, type, bytes: bytes.subarray(0, length) };
  }
  throw new Blocked('redirect_limit');
}

async function preview(pageUrl: string) {
  const signal = AbortSignal.timeout(10_000);
  let asset = await download(target(pageUrl), signal);
  if (asset.type === 'text/html') {
    let image: string | null = null;
    let protectedPage = false;
    await new HTMLRewriter()
      .on('meta', { element(el) {
        const key = el.getAttribute('property') ?? el.getAttribute('name');
        if (key === 'og:image' || key === 'twitter:image') image ||= el.getAttribute('content');
      } })
      .on('input[type="password"]', { element() { protectedPage = true; } })
      .transform(new Response(asset.bytes)).arrayBuffer();
    if (protectedPage) throw new Blocked('refused');
    if (!image) throw new Blocked('no_image');
    asset = await download(target(image, asset.url), signal);
  }
  if (!imageMatches(asset.type, String.fromCharCode(...asset.bytes.slice(0, 12)))) throw new Blocked('invalid_image');
  return asset;
}

async function processJob(env: Env, { id, ticket }: Job) {
  const { DB } = env;
  const claim = crypto.randomUUID();
  const row = await DB.prepare(`UPDATE captures SET preview_ticket = ?, preview_due = ?,
    preview_attempts = preview_attempts + 1, preview_reason = 'interrupted'
    WHERE id = ? AND ${pending} AND preview_ticket = ? AND preview_attempts < 3
    RETURNING json_extract(metadata, '$.pageUrl') AS url, preview_attempts AS attempts`)
    .bind(claim, Date.now() + lease, id, ticket).first<{ url: string; attempts: number }>();
  if (!row) return;
  const current = `WHERE id = ? AND ${pending} AND preview_ticket = ?`;
  let asset;
  try {
    asset = await preview(row.url);
    await stage(env, claim, asset.bytes, Date.now());
  } catch (error) {
    const blocked = error instanceof Blocked;
    const state = blocked ? 'blocked' : row.attempts >= 3 ? 'failed' : 'pending';
    await DB.prepare(`UPDATE captures SET preview = ?, preview_reason = ?, preview_due = ?, preview_ticket = NULL ${current}`)
      .bind(state, blocked ? error.message : 'temporary', Date.now() + 30_000, id, claim).run();
    return;
  }
  const [updated] = await DB.batch([
    DB.prepare(`UPDATE captures SET preview = 'ready', preview_reason = NULL, preview_ticket = NULL,
      preview_key = ?, media_type = ? ${current}
      AND EXISTS (SELECT 1 FROM pending_uploads WHERE id = ? AND expires_at > unixepoch() * 1000)`)
      .bind(claim, asset.type, id, claim, claim),
    DB.prepare('DELETE FROM pending_uploads WHERE id = ? AND EXISTS (SELECT 1 FROM captures WHERE id = ? AND preview_key = ?)')
      .bind(claim, id, claim),
  ]);
  if (!updated.meta.changes) await discard(env, claim);
}

export async function queue(batch: MessageBatch<Job>, env: Env) {
  if (!PUBLIC_EDGE_PREVIEWS) return;
  for (const message of batch.messages) await processJob(env, message.body);
}
