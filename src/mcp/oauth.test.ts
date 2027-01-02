import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { exportJWK, generateKeyPair, SignJWT } from "jose";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { CallToolResultSchema } from "@modelcontextprotocol/sdk/types.js";
import test from "node:test";
import { build } from "esbuild";
import { convertV4MiniflareOptions, Miniflare, type RequestInit } from "miniflare";
import { z } from "zod";

const issuer = "https://mcp.taste.naufaldi.com";
const resource = `${issuer}/mcp`;
const redirect = "https://chatgpt.com/connector_platform_oauth_redirect";

test("both MCP routes save private picks in workerd, with OAuth consent and revocation", async (t) => {
  const bundle = await build({
    entryPoints: ["worker.ts"], bundle: true, format: "esm", write: false, external: ["cloudflare:*"],
  });
  const api = await build({ entryPoints: ["../capture/worker.ts"], bundle: true, format: "esm", write: false });
  const access = "https://fixture.cloudflareaccess.com";
  const { privateKey, publicKey } = await generateKeyPair("RS256");
  const key = await exportJWK(publicKey);
  const assertion = await new SignJWT({}).setProtectedHeader({ alg: "RS256" }).setIssuer(access)
    .setSubject("owner").setAudience("taste").setExpirationTime("5m").sign(privateKey);
  const owner = { "Cf-Access-Jwt-Assertion": assertion };
  const mf = new Miniflare(convertV4MiniflareOptions({ workers: [{
    name: "taste-mcp", modules: true, script: bundle.outputFiles[0].text, compatibilityDate: "2026-12-17",
    kvNamespaces: ["OAUTH_KV", "CONNECTIONS"], serviceBindings: { TASTE: "taste" },
  }, {
    name: "taste", modules: true, script: api.outputFiles[0].text, compatibilityDate: "2026-12-17",
    routes: ["taste.naufaldi.com/*"], d1Databases: ["DB"], r2Buckets: ["MEDIA"],
    outboundService(request) {
      assert.equal(request.url, `${access}/cdn-cgi/access/certs`);
      return Response.json({ keys: [key] });
    },
  }] }));
  t.after(() => mf.dispose());
  const db = await mf.getD1Database("DB", "taste");
  const sql = await readFile("../../migrations/0001_captures.sql", "utf8")
    + await readFile("../../migrations/0002_chrome.sql", "utf8")
    + await readFile("../../migrations/0003_previews.sql", "utf8");
  await db.batch(sql.split(";").filter(stmt => stmt.trim()).map(stmt => db.prepare(stmt)));
  await db.prepare("INSERT INTO owner VALUES (1, ?, ?, ?)").bind(access, "taste", "owner").run();
  const origin = "https://taste.naufaldi.com";
  const read = (path: string) => mf.dispatchFetch(`${origin}/api/captures${path}`, { headers: owner });
  const send = (path: string, init: RequestInit = {}) => mf.dispatchFetch(issuer + path, { ...init, redirect: "manual" });
  const challenge = await send("/mcp");
  assert.equal(challenge.status, 401);
  assert.match(challenge.headers.get("WWW-Authenticate") ?? "", /oauth-protected-resource\/mcp/);
  const metadata = await send("/.well-known/oauth-protected-resource/mcp");
  assert.equal(z.object({ resource: z.string() }).parse(await metadata.json()).resource, resource);
  const discovery = await send("/.well-known/oauth-authorization-server");
  const config = z.object({
    issuer: z.literal(issuer), registration_endpoint: z.literal(issuer + "/register"),
    authorization_response_iss_parameter_supported: z.literal(true),
    code_challenge_methods_supported: z.array(z.string()), scopes_supported: z.array(z.string()),
  }).parse(await discovery.json());
  assert.ok(config.code_challenge_methods_supported.includes("S256"));
  assert.deepEqual(config.scopes_supported, ["capture:create", "offline_access"]);
  const unrelated = "https://chatgpt.com/other";
  const registration = await send("/register", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ client_name: "Private client", redirect_uris: [redirect, unrelated], token_endpoint_auth_method: "none", grant_types: ["authorization_code", "refresh_token"] }),
  });
  assert.equal(registration.status, 201);
  const { client_id } = z.object({ client_id: z.string() }).parse(await registration.json());
  const verifier = randomBytes(32).toString("base64url");
  const params = new URLSearchParams({
    client_id, redirect_uri: redirect, resource, response_type: "code", scope: "capture:create offline_access",
    state: "fixture", code_challenge_method: "S256", code_challenge: createHash("sha256").update(verifier).digest("base64url"),
  });
  const path = `/authorize?${params}`;
  assert.equal((await send(path)).status, 403);
  for (const fields of [{ redirect_uri: unrelated }, { scope: "capture:create capture:read" }]) {
    const denied = new URLSearchParams(params);
    for (const [key, value] of Object.entries(fields)) denied.set(key, value);
    assert.ok([400, 403].includes((await send(`/authorize?${denied}`, { headers: owner })).status));
  }
  const wrong = await send(path.replace(encodeURIComponent(resource), encodeURIComponent("https://other.invalid/mcp")), { headers: owner });
  assert.ok([400, 403].includes(wrong.status));
  async function decide(decision: string) {
    const approval = await send(path, { headers: owner });
    assert.equal(approval.status, 200);
    const html = await approval.text();
    const handle = html.match(/name="handle" value="([^"]+)"/)?.[1];
    assert.ok(handle);
    const cookie = approval.headers.getSetCookie().map(value => value.split(";")[0]).join("; ");
    const policy = approval.headers.get("Referrer-Policy");
    const origin = policy === "no-referrer" ? "null" : issuer;
    return send("/authorize", {
      method: "POST", headers: { ...owner, Origin: origin, Cookie: cookie },
      body: new URLSearchParams({ handle, decision }),
    });
  }
  const canceled = await decide("deny");
  assert.equal(canceled.status, 302);
  const declined = new URL(canceled.headers.get("Location")!);
  assert.equal(declined.searchParams.get("error"), "access_denied");
  assert.equal(declined.searchParams.has("code"), false);
  assert.equal(await db.prepare("SELECT id FROM connections").first(), null);
  const grant = await decide("approve");
  assert.equal(grant.status, 302);
  const id = await db.prepare("SELECT id FROM connections WHERE via = 'dots'").first<string>("id");
  assert.ok(id);
  const destination = new URL(grant.headers.get("Location")!);
  assert.equal(destination.origin + destination.pathname, redirect);
  assert.equal(destination.searchParams.get("iss"), issuer);
  const tokens = await send("/token", {
    method: "POST", body: new URLSearchParams({
      grant_type: "authorization_code", client_id, resource, redirect_uri: redirect,
      code: destination.searchParams.get("code")!, code_verifier: verifier,
    }),
  });
  assert.equal(tokens.status, 200);
  const result = z.object({ access_token: z.string(), refresh_token: z.string() }).parse(await tokens.json());
  assert.ok(result.refresh_token);
  const vault = await mf.getKVNamespace("CONNECTIONS", "taste-mcp");
  const internal = await vault.get(id);
  assert.ok(internal && !JSON.stringify(result).includes(internal));
  const discover = (token: string) => send("/mcp", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
  });
  assert.equal((await discover(internal)).status, 401);
  const tools = await discover(result.access_token);
  assert.equal(tools.status, 200);
  const listed = z.object({ result: z.object({ tools: z.array(z.object({ name: z.string(), _meta: z.object({ securitySchemes: z.unknown() }) })) }) }).parse(await tools.json());
  assert.deepEqual(listed.result.tools.map(tool => tool.name), ["save_reference"]);
  assert.deepEqual(listed.result.tools[0]._meta.securitySchemes, [{ type: "oauth2", scopes: ["capture:create"] }]);
  async function connect(path: string, token: string) {
    const client = new Client({ name: "local-sdk", version: "1" });
    t.after(() => client.close());
    await client.connect(new StreamableHTTPClientTransport(new URL(issuer + path), {
      requestInit: { headers: { Authorization: `Bearer ${token}` } },
      fetch: async (url, init) => {
        const request = new Request(url, init);
        const response = await mf.dispatchFetch(request.url, {
          method: request.method, headers: Object.fromEntries(request.headers),
          body: request.body ? await request.text() : undefined,
        });
        return new Response(response.status === 202 ? null : await response.text(), {
          status: response.status, headers: Object.fromEntries(response.headers),
        });
      },
    }));
    return async (args: Record<string, unknown>) => CallToolResultSchema.parse(await client.callTool({ name: "save_reference", arguments: args })).structuredContent;
  }
  const call = await connect("/mcp", result.access_token);
  const candidates = [{ pageUrl: "https://example.org/first" }, { pageUrl: "https://example.org/second" }];
  const args = { intent: "save", requestId: "shortlist-2", candidates };
  assert.equal((await call(args))?.status, "needs_selection");
  assert.equal(await db.prepare("SELECT count(*) AS n FROM captures").first("n"), 0);
  const picked = await call({ ...args, pick: 2 });
  assert.equal(picked?.preview, "pending");
  assert.equal(picked?.url, `${origin}/captures/${picked?.id}`);
  assert.deepEqual(await call({ ...args, pick: 2 }), picked);
  const privateRead = (path: string) => mf.dispatchFetch(`${origin}/api/captures${path}`, {
    headers: { Authorization: `Bearer ${internal}` },
  });
  assert.equal((await privateRead("")).status, 403);
  assert.equal((await privateRead(`/${picked?.id}/media`)).status, 403);
  assert.deepEqual(await (await privateRead(`/${picked?.id}`)).json(), {
    id: picked?.id, version: picked?.version, preview: "pending",
  });
  const refresh = await send("/token", {
    method: "POST", body: new URLSearchParams({
      grant_type: "refresh_token", client_id, resource, refresh_token: result.refresh_token,
    }),
  });
  assert.equal(refresh.status, 200);
  const refreshed = z.object({ access_token: z.string() }).parse(await refresh.json());
  const retry = await connect("/mcp", refreshed.access_token);
  assert.deepEqual(await retry({ ...args, pick: 2 }), picked);
  await db.prepare("UPDATE captures SET preview = 'failed' WHERE id = ?").bind(picked?.id).run();
  const items = z.object({ items: z.array(z.object({ id: z.string(), pageUrl: z.string(), preview: z.string(), via: z.string() })) });
  assert.deepEqual(items.parse(await (await read("")).json()).items, [
    { id: picked?.id, pageUrl: candidates[1].pageUrl, preview: "failed", via: "dots" },
  ]);
  const grok = await mf.dispatchFetch(`${origin}/api/connections`, {
    method: "POST", headers: { ...owner, Origin: origin, "Content-Type": "application/json" }, body: JSON.stringify({ via: "grok-bot" }),
  });
  const grantToken = z.object({ token: z.string() }).parse(await grok.json()).token;
  const upload = await connect("/grok", grantToken);
  const pixels = [
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=",
  ];
  const ids = [];
  for (const [index, base64] of pixels.entries()) {
    const image = { base64, contentType: "image/png" };
    const receipt = await upload({ intent: "save", requestId: `revision-${index}`, candidates: [{ image, pageUrl: "https://x.com/test/status/123/photo/2" }] });
    assert.equal(receipt?.status, index ? "saved_version" : "saved");
    ids.push(receipt?.id);
  }
  assert.notEqual(ids[0], ids[1]);
  for (const [index, imageId] of ids.entries()) {
    const bytes = await (await read(`/${imageId}/media`)).arrayBuffer();
    assert.equal(Buffer.from(bytes).toString("base64"), pixels[index]);
  }
  const revoke = await send(`/connections/${id}`, { method: "DELETE", headers: { ...owner, Origin: issuer } });
  assert.equal(revoke.status, 204);
  assert.equal(await vault.get(id), null);
  assert.equal(await db.prepare("SELECT id FROM connections WHERE via = 'dots'").first(), null);
  assert.equal((await discover(result.access_token)).status, 401);
  assert.equal((await discover(refreshed.access_token)).status, 401);
});
