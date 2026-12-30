# Private capture API

The public archive stays static. The Worker handles `/api/*` and `/captures/*` before assets and forwards everything else to Astro's `dist`. Captures never enter the build, sitemap or a public bucket.

Keep `/` public. Configure Access for `/captures/*` and the owner's `/api/*` requests with the same Taste application and session. A signed-in owner's Index reads the paginated list at load, on return to the tab and every 30 seconds while visible. A denied request or sign-in redirect leaves only the public studies. Receipt links (`/captures/:id`) require owner access, reuse the Index shell without caching it, and read the matching metadata and media through the same authenticated API. The browser never needs a connector token.

On a receipt, the owner can enter a reason and download `taste-save.json` for the [taste-save workflow](../.agents/skills/taste-save/SKILL.md). This reads the selected image when present but writes nothing to the API. The file includes the note, source, available credit, receipt path, version and image bytes. Keep it outside the repository. Leaving the reason blank produces no draft.

## Running locally

Use `npm ci` and `npm test`. The API tests bundle the Worker and run it in workerd with disposable D1 and R2, an ephemeral signing key and a local Access key endpoint. No account is required. To check packaging, run `npm run build` and `npx wrangler deploy --dry-run -c wrangler.capture.jsonc`. For manual local work, apply `npx wrangler d1 migrations apply taste-local --local -c wrangler.capture.jsonc` and run `npx wrangler dev --local -c wrangler.capture.jsonc`. Without a trusted owner record the API denies access.

`wrangler.capture.jsonc` is a local template, not the live `taste` deployment configuration. The existing site serves static assets from a Worker; its remote build settings are not tracked here. Before any separately authorized release, reconcile those settings and routes, bind the intended D1 and private R2, apply migrations, and configure Access for the owner paths. Do not put a public domain on the bucket. Preserve the bearer path for clients using a service binding or a gateway that forwards Bearer requests without an Access login redirect. Never log authorization, Access assertions, request bodies or grant responses.

The operator configures the single `owner` row out of band: `singleton = 1`, `issuer` is the HTTPS Access team origin without a trailing slash, `audience` is the Taste Access application AUD, `subject` is the owner's Access `sub`. Verify all three against the intended identity before enabling access. Revoke all connections before changing owners. There are no credentials in Wrangler or the repo.

## Authentication

For the unpacked extension, see [Chrome sign-in and routing](chrome.md). The one-time code exchange at `/api/chrome/token` uses PKCE rather than an owner assertion or a bearer token.

Use the `Cf-Access-Jwt-Assertion` supplied by Access for owner requests. Mutations also require `Origin: https://taste.naufaldi.com`. Clients instead send `Authorization: Bearer <Taste token>`; a bad bearer never falls back to owner access. All responses are private and non-cacheable. JSON input requires `Content-Type: application/json`. Errors return `{error}` with 400/413/415 for bad input, 401 for failed authentication, 403 for insufficient access, 404 for missing items, 409 for replay conflicts or deletion in progress, and 503 for service failures.

| Request | Access and response |
| --- | --- |
| `GET /api/connection` | Signed owner or bearer. `{via, scopes: ["capture:create", "capture:status"]}`. Check the expected `via` before serving a connector. |
| `POST /api/connections` | Owner only. `{via: "dots" \| "grok-bot" \| "chrome"}` → 201 `{id, token, expiresAt}`. Store the token privately; only its digest persists in Taste. Expires after 90 days. |
| `DELETE /api/connections/:id` | Owner revokes one connection, 204. |
| `DELETE /api/connection` | Bearer revokes itself, 204. |
| `POST /api/captures` | Owner or bearer. See below. |
| `GET /api/captures/:id` | Owner gets metadata, `via`, `version`, `capturedAt`, `preview` and relative `media` or null. A connection gets only `{id, version, preview}` for its own receipts during the replay window. |
| `GET /api/captures?cursor=…` | Owner only. `{items, cursor}` in descending creation order, up to 50 versions per page. Null cursor ends the list. |
| `GET /api/captures/:id/media` | Owner only. Original bytes, not a signed public URL. |
| `POST /api/captures/:id/retry` | Owner only, no body. Restart a failed link preview, 204. A missing, deleted or non-failed link returns 409. |
| `DELETE /api/captures/:id` | Owner only. Hides all versions, removes their objects and receipts, then returns 204. Retry the same ID after storage failure. |

These are Taste credentials, not third-party OAuth tokens. The connector is responsible for OAuth consent, PKCE, metadata, refresh and retaining Taste tokens server-side. It must never send an owner assertion or Taste token back to a bot.

## Saving

```json
{ "kind": "url", "pageUrl": "https://example.org/work", "requestId": "gesture-42" }
```

Each gesture needs a unique `requestId` (1–128 letters, digits, `_`, `.`, `:`, `-`). Optional `title` and `credit: {name?, handle?, profileUrl?}` are metadata only. Absence of credit means credit needed. Unknown fields, including `why`, `via` and publication flags, are rejected.

- `url` requires `pageUrl`. Tracking keys are removed; meaningful parameters and X photo paths stay intact. A study match returns its public URL. New URL records start `pending`. The save request does not fetch submitted URLs or wait for a queue.
- `image` accepts optional `pageUrl` and `mediaUrl`. With no page it matches uploads by file hash. A numbered X photo matches by post ID and photo number.
- `viewport` and `region` require `pageUrl` and `geometry: {width, height, pixelRatio, scrollX, scrollY}`. Regions add `geometry.rect: {x, y, width, height}`.
- All non-URL kinds require `image: {base64, contentType}` with raw base64 PNG, JPEG or WebP. The entire JSON body is capped at 12 MiB. The service checks signatures, not image decodability.

The receipt is `{id, url, status, version, preview}`. A new record returns 201 and `saved` or `version`. A repeat pick returns 200 and `already_saved`. Retrying the same normalized request on the same connection within 30 days returns 200 and the original receipt, even if preview status changed. Different content with the same request ID conflicts. Use the status endpoint for current state. New record links target the separately implemented owner page `/captures/:id`.

D1 batches serialize version assignment and receipt creation. R2 uploads use independent random keys. A losing duplicate discards its upload; an interrupted upload remains private and is reclaimed on subsequent media saves after an hour (up to ten at a time). Monitor `pending_uploads` for stalled cleanup and retry interrupted deletions by ID. Page fingerprinting is separate.

## Link previews

The pending record doubles as a durable job. Every minute the scheduled handler picks up to 25 due links, including existing pending saves. Only the capture ID and a single-use ticket go to `PREVIEWS`. The consumer claims the ticket before fetching and checks its claim again before attaching private R2 bytes. Deletion or a newer claim wins. An interrupted dispatch or consumer becomes eligible again after two minutes. D1 counts attempts, not queue deliveries.

The consumer uses fresh public HTTP(S) requests without owner headers, default ports only, with up to three manually checked redirects per resource and a ten-second network deadline. It accepts a direct PNG, JPEG or WebP or a social image (`og:image` or `twitter:image`) from HTML. HTML is limited to 512 KiB, images to 4 MiB. No JavaScript runs, no browser rendering is required, and no remote image URL reaches the owner's browser as an image source.

Owner reads include `previewAttempts` and `previewReason`. Unsafe destinations, refusals, password forms and missing or unsupported images become `blocked`. Network, temporary server or storage errors get up to three attempts, then `failed`. Retry resets the counter. The original link stays available in every state.

**Release boundary:** the local Wrangler template sets the build constant `PUBLIC_EDGE_PREVIEWS` to `false`. Local workerd does not provide the [deployed Worker’s outbound IP protections](https://developers.cloudflare.com/workers/runtime-apis/fetch/#outbound-fetch-ip-protections). Tests enable the code only with all outbound requests intercepted by fixtures. Never enable it on unrestricted local networking. For a separately authorized edge release, apply migration 0003, configure the private queue producer and consumer and minute trigger, retain `global_fetch_strictly_public` for same-zone routing, then set the build constant to `true` in that deployment configuration. Use deployed global fetch, not a private network binding: the edge rejects private DNS destinations at connection time, including redirect and image hosts. Verify routing and limits before enabling; the trigger also processes old pending links.
