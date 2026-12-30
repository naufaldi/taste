import { createRemoteJWKSet, jwtVerify } from 'jose';
import { z } from 'zod';
import { digest, Invalid, readBody } from './input';

export const origin = 'https://taste.naufaldi.com';
const grant = z.strictObject({ via: z.enum(['chrome', 'dots', 'grok-bot']) });
export type Client = { id: string; via: z.infer<typeof grant>['via'] | 'owner' };

export async function authenticate(request: Request, { DB }: Env): Promise<Client> {
  const authorization = request.headers.get('authorization');
  if (authorization !== null) {
    const match = /^Bearer ([\w-]{32,128})$/i.exec(authorization);
    if (!match) throw new Invalid(401);
    const client = await DB.prepare('SELECT id, via FROM connections WHERE digest = ? AND expires_at > ?')
      .bind(await digest(match[1]), Date.now()).first<Client>();
    if (!client) throw new Invalid(401);
    return client;
  }
  const assertion = request.headers.get('cf-access-jwt-assertion');
  if (!assertion) throw new Invalid(401);
  const config = await DB.prepare('SELECT * FROM owner WHERE singleton = 1')
    .first<{ issuer: string; audience: string; subject: string }>();
  if (!config || !/^https:\/\/[\w-]+\.cloudflareaccess\.com$/.test(config.issuer)) throw new Invalid(401);
  const keys = createRemoteJWKSet(new URL('/cdn-cgi/access/certs', config.issuer));
  try {
    await jwtVerify(assertion, keys, {
      issuer: config.issuer, subject: config.subject, audience: config.audience,
      algorithms: ['RS256'], requiredClaims: ['exp', 'sub'],
    });
  } catch {
    throw new Invalid(401);
  }
  if (request.method !== 'GET' && request.headers.get('origin') !== origin) throw new Invalid(403);
  return { id: 'owner', via: 'owner' };
}

export async function connect(request: Request, { DB }: Env) {
  const input = grant.safeParse(await readBody(request));
  if (!input.success) throw new Invalid();
  return issueConnection(DB, input.data.via);
}

export async function issueConnection(DB: Env['DB'], via: z.infer<typeof grant>['via']) {
  const id = crypto.randomUUID();
  const token = crypto.randomUUID() + crypto.randomUUID();
  const expires = Date.now() + 90 * 86400000;
  await DB.prepare('INSERT INTO connections (id, digest, via, expires_at) VALUES (?, ?, ?, ?)')
    .bind(id, await digest(token), via, expires).run();
  return { id, token, expiresAt: new Date(expires).toISOString() };
}
