import ipaddr from 'ipaddr.js';
import { z } from 'zod';

export class Invalid extends Error {
  status: number;

  constructor(status = 400) {
    super();
    this.status = status;
  }
}

export async function readBody(request: Request) {
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json' || !request.body) {
    throw new Invalid(415);
  }
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let text = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 12 * 1024 * 1024) {
      await reader.cancel();
      throw new Invalid(413);
    }
    text += decoder.decode(value, { stream: true });
  }
  try {
    return JSON.parse(text + decoder.decode());
  } catch {
    throw new Invalid();
  }
}

export function canonical(value: string) {
  const url = URL.parse(value);
  if (!url || !['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Invalid();
  const host = url.hostname.replace(/\.$/, '').replace(/^\[|\]$/g, '');
  if (ipaddr.isValid(host) ? ipaddr.process(host).range() !== 'unicast'
    : !host.includes('.') || /\.(localhost|local|internal|home|lan)$/i.test(host)) throw new Invalid();
  for (const key of [...url.searchParams.keys()]) {
    if (/^(utm_.*|fbclid|gclid|msclkid)$/i.test(key)) url.searchParams.delete(key);
  }
  return url.href;
}

const address = z.string().max(4096).transform(canonical);
const label = z.string().trim().min(1).max(512);
const common = {
  requestId: z.string().regex(/^[\w.:-]{1,128}$/),
  title: label.optional(),
  credit: z.strictObject({
    name: label.optional(), handle: label.optional(), profileUrl: address.optional(),
  }).optional(),
};
const image = z.strictObject({
  contentType: z.enum(['image/png', 'image/jpeg', 'image/webp']),
  base64: z.string().min(1),
});
const dimensions = { width: z.int().positive(), height: z.int().positive() };
const geometry = {
  ...dimensions, pixelRatio: z.number().positive(), scrollX: z.number(), scrollY: z.number(),
};
const schema = z.discriminatedUnion('kind', [
  z.strictObject({ ...common, kind: z.literal('url'), pageUrl: address }),
  z.strictObject({ ...common, kind: z.literal('image'), pageUrl: address.optional(), mediaUrl: address.optional(), image }),
  z.strictObject({ ...common, kind: z.literal('viewport'), pageUrl: address, image, geometry: z.strictObject(geometry) }),
  z.strictObject({
    ...common, kind: z.literal('region'), pageUrl: address, image,
    geometry: z.strictObject({ ...geometry, rect: z.strictObject({ ...dimensions, x: z.number().nonnegative(), y: z.number().nonnegative() }) }),
  }),
]);

export async function digest(value: string | Uint8Array<ArrayBuffer>) {
  const data = typeof value === 'string' ? new TextEncoder().encode(value) : value;
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', data)), b => b.toString(16).padStart(2, '0')).join('');
}

export function imageMatches(type: string, prefix: string) {
  return (type === 'image/png' && prefix.startsWith('\x89PNG\r\n\x1a\n'))
    || (type === 'image/jpeg' && prefix.startsWith('\xff\xd8\xff'))
    || (type === 'image/webp' && prefix.startsWith('RIFF') && prefix.slice(8, 12) === 'WEBP');
}

function decode(file: z.infer<typeof image>) {
  let raw;
  try {
    raw = atob(file.base64);
  } catch {
    throw new Invalid();
  }
  if (!imageMatches(file.contentType, raw)) throw new Invalid();
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

export async function parseCapture(body: unknown) {
  const parsed = schema.safeParse(body);
  if (!parsed.success) throw new Invalid();
  const data = parsed.data;
  const file = data.kind === 'url' ? null : data.image;
  const bytes = file && decode(file);
  const hash = bytes ? await digest(bytes) : 'pending';
  const { requestId, ...fields } = data;
  const metadata = JSON.stringify({ ...fields, image: undefined });
  let subject;
  if (data.kind === 'image') {
    const photo = data.pageUrl?.match(/^https?:\/\/(?:www\.)?(?:x|twitter)\.com\/[^/]+\/status\/(\d+)\/photo\/(\d+)(?:[/?#]|$)/i);
    subject = photo ? ['photo', photo[1], photo[2]]
      : data.pageUrl ? ['image', data.pageUrl, data.mediaUrl] : ['upload', hash];
  } else {
    subject = [data.kind, data.pageUrl, 'geometry' in data ? data.geometry : null];
  }
  return {
    requestId, metadata, hash, bytes, mediaType: file?.contentType ?? null,
    url: data.kind === 'url' ? data.pageUrl : null,
    subject: await digest(JSON.stringify(subject)),
    fingerprint: await digest(JSON.stringify([metadata, hash, file?.contentType])),
  };
}
