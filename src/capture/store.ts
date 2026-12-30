import { SAVES } from '../data/saves';
import { origin, type Client } from './auth';
import { canonical, Invalid, parseCapture } from './input';

const studies = new Map(SAVES.flatMap(save => save.source ? [[canonical(save.source), save.slug] as const] : []));

type Receipt = {
  capture_id: string; version: number; status: string; preview: string; digest: string;
};
type Row = {
  id: string; version: number; preview: string; via: string; captured_at: string;
  metadata: string; media_type: string | null;
  preview_attempts: number; preview_reason: string | null;
};

export async function discard({ DB, MEDIA }: Env, id: string) {
  await MEDIA.delete(id);
  await DB.prepare('DELETE FROM pending_uploads WHERE id = ?').bind(id).run();
}

export async function stage(env: Env, id: string, bytes: Uint8Array, now: number) {
  const stale = await env.DB.prepare('SELECT id FROM pending_uploads WHERE expires_at <= ? LIMIT 10')
    .bind(now).all<{ id: string }>();
  for (const upload of stale.results) await discard(env, upload.id);
  await env.DB.prepare('INSERT INTO pending_uploads VALUES (?, ?)').bind(id, now + 3600000).run();
  await env.MEDIA.put(id, bytes);
}

export async function save(env: Env, client: Client, body: unknown) {
  const input = await parseCapture(body);
  const { DB } = env;
  const { requestId, fingerprint, subject, hash } = input;
  const study = input.url && studies.get(input.url);
  const id = crypto.randomUUID();
  const now = Date.now();
  const expires = now + 30 * 86400000;
  const statements = [DB.prepare('DELETE FROM receipts WHERE expires_at <= ?').bind(now)];
  if (study) {
    statements.push(DB.prepare(`INSERT INTO receipts VALUES (?, ?, ?, ?, 'already_saved', 1, 'ready', ?)
      ON CONFLICT DO NOTHING`).bind(client.id, requestId, fingerprint, study, expires));
  } else {
    statements.push(
      DB.prepare(`INSERT INTO captures (id, subject, hash, version, captured_at, via, metadata, media_type, preview)
        SELECT ?, ?, ?, (SELECT COALESCE(MAX(version), 0) + 1 FROM captures WHERE subject = ?), ?, ?, ?, ?, ?
        WHERE (? IS NULL OR EXISTS (SELECT 1 FROM pending_uploads WHERE id = ? AND expires_at > unixepoch() * 1000))
          AND NOT EXISTS (SELECT 1 FROM receipts WHERE client = ? AND request_id = ?)
          AND NOT EXISTS (SELECT 1 FROM captures WHERE subject = ? AND deleting = 1)
        ON CONFLICT (subject, hash) DO NOTHING`)
        .bind(id, subject, hash, subject, new Date(now).toISOString(), client.via, input.metadata,
          input.mediaType, input.bytes ? 'ready' : 'pending', input.mediaType, id, client.id, requestId, subject),
      DB.prepare(`INSERT INTO receipts
        SELECT ?, ?, ?, id, CASE WHEN id != ? THEN 'already_saved' WHEN version = 1 THEN 'saved' ELSE 'version' END,
          version, preview, ? FROM captures WHERE subject = ? AND hash = ? AND deleting = 0
        ON CONFLICT DO NOTHING`).bind(client.id, requestId, fingerprint, id, expires, subject, hash),
    );
  }
  if (input.bytes) {
    await stage(env, id, input.bytes, now);
    statements.push(DB.prepare('DELETE FROM pending_uploads WHERE id = ? AND EXISTS (SELECT 1 FROM captures WHERE id = ?)')
      .bind(id, id));
  }
  statements.push(DB.prepare('SELECT * FROM receipts WHERE client = ? AND request_id = ?').bind(client.id, requestId));

  const result = await DB.batch<Receipt>(statements);
  const receipt = result.at(-1)?.results[0];
  if (input.bytes && receipt?.capture_id !== id) await discard(env, id);
  if (!receipt) throw new Invalid(409);
  if (receipt.digest !== fingerprint) throw new Invalid(409);
  const { capture_id, version, status, preview } = receipt;
  const url = capture_id.includes('/') ? `${origin}/${capture_id}/` : `${origin}/captures/${capture_id}`;
  return { created: capture_id === id, receipt: { id: capture_id, version, status, preview, url } };
}

function detail(row: Row) {
  return {
    ...JSON.parse(row.metadata), id: row.id, via: row.via, version: row.version,
    capturedAt: row.captured_at, preview: row.preview,
    previewAttempts: row.preview_attempts, previewReason: row.preview_reason,
    media: row.media_type ? `/api/captures/${row.id}/media` : null,
  };
}

export async function list({ DB }: Env, cursor: string | null) {
  const page = await DB.prepare(`SELECT * FROM captures WHERE deleting = 0
    AND (captured_at, id) < (?, ?) ORDER BY captured_at DESC, id DESC LIMIT 51`)
    .bind(cursor?.split(',')[0] ?? 'Z', cursor?.split(',')[1] ?? '').all<Row>();
  const last = page.results[49];
  return {
    items: page.results.slice(0, 50).map(detail),
    cursor: page.results.length > 50 ? `${last.captured_at},${last.id}` : null,
  };
}

export async function get({ DB }: Env, client: Client, id: string) {
  if (client.via !== 'owner') {
    const status = await DB.prepare(`SELECT id, captures.preview, captures.version FROM captures
      JOIN receipts ON captures.id = receipts.capture_id
      WHERE id = ? AND client = ? AND deleting = 0 AND expires_at > ? LIMIT 1`)
      .bind(id, client.id, Date.now()).first();
    if (!status) throw new Invalid(404);
    return status;
  }
  const row = await DB.prepare('SELECT * FROM captures WHERE id = ? AND deleting = 0').bind(id).first<Row>();
  if (!row) throw new Invalid(404);
  return detail(row);
}

export async function remove({ DB, MEDIA }: Env, id: string) {
  const rows = await DB.prepare(`UPDATE captures SET deleting = 1
    WHERE subject = (SELECT subject FROM captures WHERE id = ?) RETURNING COALESCE(preview_key, id) AS object_key`)
    .bind(id).all<{ object_key: string }>();
  if (!rows.results.length) throw new Invalid(404);
  for (let i = 0; i < rows.results.length; i += 1000) {
    await MEDIA.delete(rows.results.slice(i, i + 1000).map((row: { object_key: string }) => row.object_key));
  }
  await DB.batch([
    DB.prepare(`DELETE FROM receipts WHERE capture_id IN
      (SELECT id FROM captures WHERE deleting = 1 AND subject = (SELECT subject FROM captures WHERE id = ?))`).bind(id),
    DB.prepare('DELETE FROM captures WHERE deleting = 1 AND subject = (SELECT subject FROM captures WHERE id = ?)').bind(id),
  ]);
}
