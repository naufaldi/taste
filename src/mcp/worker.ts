import { AuthorizationError, OAuthProvider, type OAuthHelpers } from "@cloudflare/workers-oauth-provider";
import { z } from "zod";
import { handleMcp, taste } from "./mcp.ts";

const issuer = "https://mcp.taste.naufaldi.com";
const resource = `${issuer}/mcp`;
const chatgptCallback = "https://chatgpt.com/connector_platform_oauth_redirect";
const scope = "capture:create";
type Env = {
  TASTE: Fetcher;
  OAUTH_KV: KVNamespace;
  CONNECTIONS: KVNamespace;
  OAUTH_PROVIDER: OAuthHelpers;
};
const connection = z.object({
  id: z.string().regex(/^[\w-]+$/),
  token: z.string().min(1),
  expiresAt: z.iso.datetime(),
});

function consent(handle: string, name: string, headers: Headers) {
  const escape = (text: string) => text.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  headers.set("Content-Type", "text/html; charset=utf-8");
  headers.set("Cache-Control", "no-store");
  headers.set("Referrer-Policy", "strict-origin");
  headers.set("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; style-src 'unsafe-inline'; form-action 'self' https://chatgpt.com");
  return new Response(`<!doctype html><html lang="en"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Connect ChatGPT to Taste</title>
    <style>
      body{margin:0;background:#faf9f6;color:#242320;font:16px/1.55 system-ui,sans-serif}
      main{max-width:28rem;margin:12vh auto;padding:1.5rem;overflow-wrap:anywhere}
      h1{font-size:1.6rem;line-height:1.25;letter-spacing:-.03em}
      p{color:#54534f}form{display:flex;gap:.75rem;margin-top:2rem}
      button{font:inherit;font-weight:550;padding:.625rem 1.2rem;min-height:44px;border:1px solid #c9c7c1;border-radius:2rem;background:transparent;color:inherit;cursor:pointer}
      button:last-child{background:#242320;color:white;border-color:#242320}
      button:focus-visible{outline:3px solid #2059bd;outline-offset:3px}
    </style><main><strong>Taste</strong><h1>Let ChatGPT save private references?</h1>
    <p>It can add links and images. It can’t browse your library, edit your notes or publish anything.</p>
    <p>The app calls itself <b>${escape(name)}</b>. That name isn’t verified. Access goes to <b>chatgpt.com</b>. Only allow this if you started the connection there.</p>
    <form method="post" action="/authorize"><input type="hidden" name="handle" value="${escape(handle)}">
    <button name="decision" value="deny">Cancel</button><button name="decision" value="approve">Allow saves</button></form></main></html>`, { headers });
}

async function authorize(request: Request, env: Env) {
  const { pathname } = new URL(request.url);
  const revoke = pathname.match(/^\/connections\/([\w-]+)$/);
  if (pathname !== "/authorize" && !revoke) return new Response(null, { status: 404 });
  const assertion = request.headers.get("Cf-Access-Jwt-Assertion");
  const denied = new Response(null, { status: 403 });
  if (!assertion) return denied;
  const headers = { "Cf-Access-Jwt-Assertion": assertion, Origin: taste, "Content-Type": "application/json" };
  const check = await env.TASTE.fetch(`${taste}/api/connection`, { headers });
  if (check.status !== 200 || (await check.json<{ via: string }>()).via !== "owner") return denied;
  if (revoke) {
    if (request.method !== "DELETE" || request.headers.get("Origin") !== issuer) return denied;
    const id = revoke[1];
    if (!await env.CONNECTIONS.get(id)) return new Response(null, { status: 404 });
    const result = await env.TASTE.fetch(`${taste}/api/connections/${id}`, { method: "DELETE", headers });
    if (![204, 404].includes(result.status)) return new Response(null, { status: 503 });
    await env.CONNECTIONS.delete(id);
    return new Response(null, { status: 204 });
  }
  const oauth = env.OAUTH_PROVIDER;
  if (request.method === "GET") {
    const auth = await oauth.parseAuthRequest(request);
    if (auth.resource !== resource || auth.codeChallengeMethod !== "S256" || !auth.codeChallenge ||
        auth.redirectUri !== chatgptCallback || !auth.scope.includes(scope) ||
        auth.scope.some(s => s !== scope && s !== "offline_access")) return denied;
    const details = await oauth.describeConsent(auth);
    const transaction = await oauth.beginConsent(auth);
    return consent(transaction.handle, details.clientName, transaction.headers);
  }
  if (request.method !== "POST" || request.headers.get("Origin") !== issuer) return denied;
  const form = await request.formData();
  const handle = String(form.get("handle"));
  if (form.get("decision") !== "approve") {
    const canceled = await oauth.denyConsent(request, handle);
    return new Response(null, { status: 302, headers: canceled.headers });
  }
  const approved = await oauth.approveConsent(request, handle);
  const minted = await env.TASTE.fetch(`${taste}/api/connections`, {
    method: "POST", headers, body: JSON.stringify({ via: "dots" }),
  });
  if (minted.status !== 201) return denied;
  const { id, token, expiresAt } = connection.parse(await minted.json());
  try {
    await env.CONNECTIONS.put(id, token, { expiration: Math.floor(Date.parse(expiresAt) / 1000) });
    const { redirectTo } = await oauth.completeAuthorization({
      request: approved.request, userId: "owner", scope: approved.request.scope,
      metadata: { connectionId: id }, props: { connectionId: id },
    });
    approved.headers.set("Location", redirectTo);
    return new Response(null, { status: 302, headers: approved.headers });
  } catch (error) {
    await env.TASTE.fetch(`${taste}/api/connections/${id}`, { method: "DELETE", headers });
    await env.CONNECTIONS.delete(id);
    throw error;
  }
}

const provider = new OAuthProvider<Env>({
  apiRoute: "/mcp",
  authorizeEndpoint: "/authorize",
  tokenEndpoint: "/token",
  clientRegistrationEndpoint: "/register",
  clientIdMetadataDocumentEnabled: false,
  scopesSupported: [scope, "offline_access"],
  requiredScopes: [scope],
  resourceMetadata: { resource, authorization_servers: [issuer] },
  defaultHandler: { fetch: authorize },
  apiHandler: {
    async fetch(request, env, ctx) {
      const { connectionId } = z.object({ connectionId: z.string() }).parse(ctx.props);
      const token = await env.CONNECTIONS.get(connectionId);
      if (!token) return new Response(null, { status: 401 });
      const local = new Request(request);
      local.headers.set("Authorization", `Bearer ${token}`);
      return handleMcp(local, req => env.TASTE.fetch(req), "dots");
    },
  },
});

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext) {
    const url = new URL(request.url);
    if (url.origin !== issuer) return new Response(null, { status: 404 });
    if (url.pathname === "/grok" || url.pathname.startsWith("/mcp")) {
      const origin = request.headers.get("Origin");
      if (origin && origin !== issuer && origin !== "https://chatgpt.com") return new Response(null, { status: 403 });
    }
    try {
      if (url.pathname === "/grok") return await handleMcp(request, req => env.TASTE.fetch(req), "grok-bot");
      return await provider.fetch(request, env, ctx);
    } catch (error) {
      return new Response(null, { status: error instanceof AuthorizationError ? 400 : 503 });
    }
  },
};
