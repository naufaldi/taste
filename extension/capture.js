export const taste = 'https://taste.naufaldi.com';

export class TemporaryFailure extends Error {}
export class ExpiredAccess extends Error {}

function interrupted() {
  throw new TemporaryFailure();
}

async function fetchCapture(request, url, options) {
  const response = await request(url, options).catch(interrupted);
  if ([408, 429].includes(response.status) || response.status >= 500) throw new TemporaryFailure();
  return response;
}

export async function save(pick, token, signIn, request = fetch) {
  const send = credential => fetchCapture(request, `${taste}/api/captures`, {
    method: 'POST', credentials: 'omit', redirect: 'error',
    headers: { Authorization: `Bearer ${credential}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(pick), signal: AbortSignal.timeout(25000),
  });
  let response = await send(token || await signIn());
  if (response.status === 401 && token && signIn) response = await send(await signIn());
  if (response.status === 401) throw new ExpiredAccess();
  if (![200, 201].includes(response.status)) throw new Error('Save failed');
  const receipt = JSON.parse(await response.text().catch(interrupted));
  const capture = /^[\w-]+$/.test(receipt.id) && receipt.url === `${taste}/captures/${receipt.id}`;
  const study = pick.kind === 'url' && receipt.status === 'already_saved' &&
    /^(blog|color|component|source|website)\/[\w-]+$/.test(receipt.id) && receipt.url === `${taste}/${receipt.id}/`;
  if (!['saved', 'version', 'already_saved'].includes(receipt.status) ||
      !Number.isSafeInteger(receipt.version) || receipt.version < 1 ||
      typeof receipt.id !== 'string' || !(capture || study)) throw new Error('Invalid receipt');
  return receipt;
}

const isX = url => /^(?:(?:www|mobile)\.)?(?:x|twitter)\.com$/i.test(url.hostname);

export function post(value) {
  const url = URL.parse(value);
  if (!url || !isX(url)) return;
  const match = /^\/(\w{1,15})\/status\/(\d+)(?:\/photo\/([1-4]))?\/?$/.exec(url.pathname);
  if (!match || match[1] === 'i') return;
  const [, handle, id, photo] = match;
  const profileUrl = `https://x.com/${handle}`;
  return {
    pageUrl: `${profileUrl}/status/${id}${photo ? `/photo/${photo}` : ''}`,
    credit: { handle: `@${handle}`, profileUrl },
  };
}

export function source(pageUrl, linkUrl, nearby = []) {
  if (!isX(new URL(pageUrl))) return { pageUrl };
  const links = nearby.map(post).filter(Boolean);
  const posts = new Set(links.map(link => link.pageUrl.split('/photo/')[0]));
  return post(linkUrl) || (posts.size === 1 && post([...posts][0])) || post(pageUrl) || { pageUrl };
}

export async function readImage(srcUrl) {
  const response = await fetchCapture(fetch, srcUrl, {
    credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error', signal: AbortSignal.timeout(20000),
  });
  const contentType = response.headers.get('content-type')?.split(';')[0];
  if (!response.ok || !['image/png', 'image/jpeg', 'image/webp'].includes(contentType)) {
    throw new Error('Unsupported image');
  }
  const reader = response.body.getReader();
  let binary = '';
  for (;;) {
    const { value, done } = await reader.read().catch(interrupted);
    if (done) break;
    if (binary.length + value.length > 9 * 1024 * 1024 - 16384) {
      await reader.cancel();
      throw new Error('Image too large');
    }
    for (let i = 0; i < value.length; i += 8192) {
      binary += String.fromCharCode(...value.subarray(i, i + 8192));
    }
  }
  return { contentType, base64: btoa(binary) };
}
