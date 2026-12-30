import { z } from 'zod';
import { issueConnection } from './auth';
import { digest, Invalid, readBody } from './input';

const callback = 'https://kkljkkdilfgkfbfkcfknlegojcigibhf.chromiumapp.org/';
const nonce = z.string().regex(/^[\w-]{43}$/);
const authorization = z.object({
  state: nonce, code_challenge: nonce, code_challenge_method: z.literal('S256'),
});

async function chromeOwner(DB: Env['DB']) {
  const account = await DB.prepare('SELECT issuer, subject FROM owner WHERE singleton = 1')
    .first<{ issuer: string; subject: string }>();
  if (!account) throw new Invalid(401);
  return digest(JSON.stringify(['chrome', account.issuer, account.subject]));
}

export async function authorizeChrome(request: Request, { DB }: Env, headers: HeadersInit) {
  const parsed = authorization.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success) throw new Invalid();
  if (request.method === 'GET') {
    return new Response(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Connect Chrome to Taste</title>
<style>
  :root { --page: oklch(98.5% .002 95); --text: oklch(20% .003 95); --muted: oklch(40.6% .003 95); --accent: oklch(46.5% .13 255) }
  body { margin: 0; background: var(--page); color: var(--text); font: 16px/1.5 system-ui, sans-serif }
  main { max-width: 27rem; padding: 15vh 24px 32px; margin: auto }
  strong { font: italic bold 24px Georgia, serif; color: var(--accent) }
  h1 { font-size: 28px; letter-spacing: -.035em; line-height: 1.15; margin: 32px 0 12px }
  p { color: var(--muted); margin: 0 0 16px }
  button { font: inherit; font-weight: 550; padding: 10px 20px; margin-top: 8px; border: 0; border-radius: 10px; background: var(--text); color: var(--page); cursor: pointer }
  button:focus-visible { outline: 2px solid var(--accent); outline-offset: 4px }
  button:active { background: var(--muted) }
</style></head>
<body><main><strong>Taste</strong><h1>Connect Chrome to Taste?</h1>
<p>Save images you choose to your private library. The extension can check those saves, but it can’t browse your library or edit your notes.</p>
<p>Only connect if you started this in the Taste extension. Otherwise, close this window.</p>
<form method="post"><button>Connect Chrome</button></form></main></body></html>`, {
      headers: {
        ...headers, 'Content-Type': 'text/html; charset=utf-8', 'Referrer-Policy': 'same-origin',
        'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
      },
    });
  }
  if (request.method !== 'POST') throw new Invalid(405);
  const code = crypto.randomUUID();
  const now = Date.now();
  await DB.batch([
    DB.prepare('DELETE FROM chrome_codes WHERE expires_at <= ?').bind(now),
    DB.prepare('INSERT INTO chrome_codes VALUES (?, ?, ?)').bind(await digest(code + await chromeOwner(DB)), parsed.data.code_challenge, now + 60000),
  ]);
  const location = new URL(callback);
  location.search = new URLSearchParams({ state: parsed.data.state, code }).toString();
  return new Response(null, { status: 303, headers: { ...headers, Location: location.href, 'Referrer-Policy': 'no-referrer' } });
}

export async function exchangeChrome(request: Request, { DB }: Env) {
  const parsed = z.strictObject({ code: z.uuid(), code_verifier: nonce }).safeParse(await readBody(request));
  if (!parsed.success) throw new Invalid();
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(parsed.data.code_verifier));
  const challenge = btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const owner = await chromeOwner(DB);
  const used = await DB.prepare('DELETE FROM chrome_codes WHERE digest = ? AND challenge = ? AND expires_at > ? RETURNING digest')
    .bind(await digest(parsed.data.code + owner), challenge, Date.now()).first();
  if (!used) throw new Invalid(401);
  return { ...await issueConnection(DB, 'chrome'), owner };
}
