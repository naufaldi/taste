import { readImage, save, source } from './capture.js';
import { signIn } from './sign-in.js';

const restricted = chrome.storage.local.setAccessLevel({ accessLevel: 'TRUSTED_CONTEXTS' });

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'image', title: 'Save to Taste', contexts: ['image'],
    documentUrlPatterns: ['https://*/*', 'http://*/*'],
  });
});

function surroundingLinks(srcUrl) {
  const images = [...document.images].filter(image => image.currentSrc === srcUrl);
  if (images.length !== 1) return [];
  const image = images[0];
  const own = image.closest('a[href]');
  if (own?.pathname.includes('/status/')) return [own.href];
  const container = image.closest('[data-testid="quoteTweet"], article, [role="article"]');
  if (!container) return [];
  return [...container.querySelectorAll('a[href*="/status/"]')]
    .filter(link => link.closest('[data-testid="quoteTweet"], article, [role="article"]') === container)
    .map(link => link.href);
}

async function pickImage({ pageUrl, linkUrl, srcUrl, frameId }, tab) {
  for (const value of [pageUrl, srcUrl]) {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('Unsupported URL');
  }
  let nearby = [];
  if (/(^|\.)(x|twitter)\.com$/.test(new URL(pageUrl).hostname) && !source(pageUrl, linkUrl).pageUrl.includes('/photo/')) {
    const [result] = await chrome.scripting.executeScript({
      target: { tabId: tab.id, frameIds: [frameId ?? 0] }, func: surroundingLinks, args: [srcUrl],
    }).catch(() => []);
    nearby = result?.result || [];
  }
  return {
    requestId: crypto.randomUUID(), kind: 'image', mediaUrl: srcUrl,
    ...source(pageUrl, linkUrl, nearby), image: await readImage(srcUrl),
  };
}

async function show(message, url) {
  await chrome.storage.session.set({ result: { message, url } });
  await chrome.action.setTitle({ title: `Taste · ${message}` });
  await chrome.action.openPopup().catch(() => {});
}

let signingIn;
function connect() {
  signingIn ??= signIn().finally(() => { signingIn = undefined; });
  return signingIn;
}

chrome.runtime.onMessage.addListener((message, sender) => {
  if (message === 'connect' && sender.url === chrome.runtime.getURL('status.html')) {
    restricted.then(connect).then(() => show('Connected to Taste'), () => show('Sign-in cancelled'));
  }
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== 'image') return;
  try {
    await restricted;
    await chrome.storage.session.set({ result: { message: 'Waiting to send' } });
    const pick = await pickImage(info, tab);
    const { token } = await chrome.storage.local.get('token');
    const result = await save(pick, token, connect);
    const message = result.status === 'already_saved' ? 'Already saved'
      : result.status === 'version' ? `Saved as version ${result.version}` : 'Saved';
    await show(message, result.url);
  } catch {
    await show('Couldn’t save this image. Right-click it to try again.');
  }
});
