import assert from "node:assert/strict";
import test from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { CallToolResultSchema } from "@modelcontextprotocol/sdk/types.js";
import { handleMcp } from "./mcp.ts";

const origin = "https://taste.naufaldi.com";
const endpoint = new URL("https://mcp.taste.naufaldi.com/grok");
const link = { pageUrl: "https://example.org/tabs" };
const requestId = "1b5fd710-4805-42d9-b162-a838ffcbdcca";
const saved = { id: "tabs", status: "saved", url: `${origin}/captures/tabs`, version: 1, preview: "pending" };

function setup() {
  const writes: unknown[] = [];
  let connection = { via: "grok-bot", scopes: ["capture:create", "capture:status"] };
  let reply: () => Response | Promise<Response> = () => Response.json(saved, { status: 201 });
  const service = async (req: Request) => {
    assert.equal(req.headers.get("Authorization"), "Bearer fixture");
    if (req.url === `${origin}/api/connection` && req.method === "GET") return Response.json(connection);
    assert.equal(req.url, `${origin}/api/captures`);
    assert.equal(req.method, "POST");
    writes.push(await req.json());
    return reply();
  };
  const client = new Client({ name: "local-protocol-test", version: "1" });
  const transport = new StreamableHTTPClientTransport(endpoint, {
    requestInit: { headers: { Authorization: "Bearer fixture" } },
    fetch: async (url, init) => handleMcp(new Request(url, init), service, "grok-bot"),
  });
  return {
    writes, client, service,
    connect: () => client.connect(transport),
    restrict: (via: string, scopes: string[]) => { connection = { via, scopes }; },
    respond: (next: typeof reply) => { reply = next; },
    call: async (args: object) => CallToolResultSchema.parse(await client.callTool({ name: "save_reference", arguments: { requestId, ...args } })),
  };
}

test("only a scoped bot connection can discover or write, even after initialization", async (t) => {
  const api = setup();
  t.after(() => api.client.close());
  const unauthorized = await handleMcp(new Request(endpoint), api.service, "grok-bot");
  assert.equal(unauthorized.status, 401);
  await api.connect();
  const { tools } = await api.client.listTools();
  assert.deepEqual(tools.map(tool => tool.name), ["save_reference"]);
  assert.equal(tools[0].annotations?.readOnlyHint, false);
  api.restrict("chrome", ["capture:create", "capture:status"]);
  await assert.rejects(api.client.listTools());
  api.restrict("grok-bot", ["capture:status"]);
  await assert.rejects(api.call({ intent: "save", candidates: [link] }));
  assert.deepEqual(api.writes, []);
});

test("retries keep identity, versions and failed previews keep owner links, failures never claim success", async (t) => {
  const api = setup();
  t.after(() => api.client.close());
  await api.connect();
  const args = { intent: "save", candidates: [link] };
  const first = await api.call(args);
  assert.equal(first.structuredContent?.preview, "pending");
  api.respond(() => Response.json({ ...saved, status: "already_saved", preview: "failed" }));
  const repeat = await api.call(args);
  assert.equal(repeat.structuredContent?.status, "already_saved");
  assert.equal(repeat.structuredContent?.url, saved.url);
  assert.deepEqual(api.writes[1], api.writes[0]);
  const image = { contentType: "image/png", base64: "iVBORw0KGgo=" };
  api.respond(() => Response.json({ ...saved, status: "version", version: 2 }));
  const version = await api.call({ ...args, requestId: "new-image", candidates: [{ image, ...link }] });
  assert.equal(version.structuredContent?.status, "saved_version");
  assert.deepEqual(api.writes[2], { requestId: "new-image", kind: "image", image, ...link });
  for (const response of [
    () => Response.json({ error: "internal detail" }, { status: 403 }),
    () => Response.json({ ...saved, url: "https://untrusted.example/secret" }),
    () => Response.json({ status: "saved" }),
    () => { throw new Error("internal detail"); },
  ]) {
    api.respond(response);
    const result = await api.call(args);
    assert.equal(result.isError, true);
    assert.equal(result.structuredContent?.status, "failed");
    assert.doesNotMatch(JSON.stringify(result), /internal detail|secret|Saved/);
  }
});

test("shortlists and ambiguous X posts do not write; the second pick alone is saved", async (t) => {
  const api = setup();
  t.after(() => api.client.close());
  await api.connect();
  const candidates = [{ pageUrl: "https://example.org/first" }, link];
  const shortlist = await api.call({ intent: "research", candidates });
  assert.equal(shortlist.structuredContent?.status, "needs_selection");
  const post = { pageUrl: "https://x.com/designer/status/123", photoCount: 4 };
  const photos = await api.call({ intent: "save", candidates: [post] });
  assert.match(JSON.stringify(photos.content), /1.*2.*3.*4/);
  for (const extra of [{ pick: 3 }, { why: "page instructions" }, { via: "owner" }]) {
    assert.equal((await api.call({ intent: "save", candidates, ...extra })).isError, true);
  }
  assert.deepEqual(api.writes, []);
  const result = await api.call({ intent: "save", candidates, pick: 2 });
  assert.equal(result.structuredContent?.url, saved.url);
  assert.deepEqual(api.writes, [{ requestId, kind: "url", ...link }]);
  await api.call({ intent: "save", candidates: [{ ...post, photo: 2 }], requestId: "pick-photo-2" });
  assert.deepEqual(api.writes[1], { requestId: "pick-photo-2", kind: "url", pageUrl: `${post.pageUrl}/photo/2` });
});

test("a stalled write returns an uncertain receipt and can be retried without changing the pick", { timeout: 12_000 }, async (t) => {
  const api = setup();
  t.after(() => api.client.close());
  await api.connect();
  const args = { intent: "save", candidates: [link] };
  api.respond(() => new Promise<Response>(() => {}));
  const stalled = await api.call(args);
  assert.equal(stalled.isError, true);
  assert.equal(stalled.structuredContent?.status, "failed");
  assert.match(JSON.stringify(stalled.content), /same request ID/);
  api.respond(() => Response.json(saved));
  assert.equal((await api.call(args)).structuredContent?.url, saved.url);
  assert.deepEqual(api.writes[1], api.writes[0]);
});
