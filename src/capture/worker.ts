import { authenticate, connect } from './auth';
import { authorizeChrome, exchangeChrome } from './chrome';
import { Invalid, readBody } from './input';
import { queue, retry, scheduled } from './preview';
import { get, list, remove, save } from './store';

declare const HTMLRewriter: typeof import('@cloudflare/workers-types').HTMLRewriter;

const headers = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' };
const json = (data: unknown, status = 200) => Response.json(data, { status, headers });
const empty = () => new Response(null, { status: 204, headers });

async function api(request: Request, env: Env, url: URL) {
  if (url.pathname === '/api/chrome/token' && request.method === 'POST') {
    return json(await exchangeChrome(request, env), 201);
  }
  const client = await authenticate(request, env);
  const owner = client.via === 'owner';
  const { pathname } = url;
  const { method } = request;
  if (pathname === '/api/connection' && method === 'GET') {
    return json({ via: client.via, scopes: ['capture:create', 'capture:status'] });
  }
  if (pathname === '/api/connection' && method === 'DELETE' && !owner) {
    await env.DB.prepare('DELETE FROM connections WHERE id = ?').bind(client.id).run();
    return empty();
  }
  if (pathname === '/api/captures' && method === 'POST') {
    const result = await save(env, client, await readBody(request));
    return json(result.receipt, result.created ? 201 : 200);
  }
  const capture = /^\/api\/captures\/([\w-]+)(\/media)?$/.exec(pathname);
  if (capture && !capture[2] && method === 'GET') return json(await get(env, client, capture[1]));
  if (!owner) throw new Invalid(403);
  const failed = /^\/api\/captures\/([\w-]+)\/retry$/.exec(pathname);
  if (failed && method === 'POST') {
    await retry(env, failed[1]);
    return empty();
  }
  if (pathname === '/api/chrome/authorize') return authorizeChrome(request, env, headers);
  if (pathname === '/api/connections' && method === 'POST') return json(await connect(request, env), 201);
  const connection = /^\/api\/connections\/([\w-]+)$/.exec(pathname);
  if (connection && method === 'DELETE') {
    await env.DB.prepare('DELETE FROM connections WHERE id = ?').bind(connection[1]).run();
    return empty();
  }
  if (pathname === '/api/captures' && method === 'GET') return json(await list(env, url.searchParams.get('cursor')));
  if (capture && !capture[2] && method === 'DELETE') {
    await remove(env, capture[1]);
    return empty();
  }
  if (capture?.[2] && method === 'GET') {
    const row = await env.DB.prepare('SELECT media_type, preview_key FROM captures WHERE id = ? AND deleting = 0')
      .bind(capture[1]).first<{ media_type: string; preview_key: string | null }>();
    if (!row?.media_type) throw new Invalid(404);
    const object = await env.MEDIA.get(row.preview_key ?? capture[1]);
    if (!object) throw new Invalid(404);
    return new Response(object.body, { headers: { ...headers, 'Content-Type': row.media_type } });
  }
  throw new Invalid(404);
}

export default {
  scheduled,
  queue,
  async fetch(request: Request, env: Env) {
    const url = new URL(request.url);
    const receipt = /^\/captures\/([\w-]+)\/?$/.exec(url.pathname);
    if (!receipt && !url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    try {
      if (receipt) {
        if (request.method !== 'GET') throw new Invalid(404);
        const client = await authenticate(request, env);
        if (client.via !== 'owner') throw new Invalid(403);
        const shell = await env.ASSETS.fetch(new URL('/', url));
        if (!shell.ok) throw new Invalid(503);
        const page = new HTMLRewriter()
          .on('html', { element(el) { el.setAttribute('data-receipt', receipt[1]); } })
          .on('title', { element(el) { el.setInnerContent('Private save · taste'); } })
          .on('.hero', { element(el) { el.remove(); } })
          .transform(shell);
        page.headers.set('Cache-Control', headers['Cache-Control']);
        page.headers.set('X-Robots-Tag', 'noindex, nofollow');
        page.headers.set('Referrer-Policy', 'no-referrer');
        page.headers.delete('ETag');
        return page;
      }
      return await api(request, env, url);
    } catch (error) {
      const status = error instanceof Invalid ? error.status : 503;
      return json({ error: status === 503 ? 'service_unavailable' : `request_${status}` }, status);
    }
  },
};
