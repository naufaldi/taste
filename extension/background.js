import { post, source } from './capture.js';
import { alarm, deliver, enqueue, pendingKeys } from './outbox.js';
import { signIn } from './sign-in.js';
import { screenshot } from './screenshot.js';

const restricted = chrome.storage.local.setAccessLevel({ accessLevel: 'TRUSTED_CONTEXTS' });

chrome.runtime.onInstalled.addListener(() => {
  for (const [id, title] of [
    ['image', 'Save to Taste'],
    ['url', 'Save page link to Taste'],
    ['viewport', 'Save visible area to Taste'],
    ['region', 'Save region to Taste'],
  ]) {
    chrome.contextMenus.create({
      id, title, contexts: [id === 'image' ? 'image' : 'page'],
      documentUrlPatterns: ['https://*/*', 'http://*/*'],
    });
  }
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
  if (/(^|\.)(x|twitter)\.com$/.test(new URL(pageUrl).hostname) && !post(linkUrl)) {
    const [result] = await chrome.scripting.executeScript({
      target: { tabId: tab.id, frameIds: [frameId ?? 0] }, func: surroundingLinks, args: [srcUrl],
    }).catch(() => []);
    nearby = result?.result || [];
  }
  return {
    requestId: crypto.randomUUID(), kind: 'image', mediaUrl: srcUrl,
    ...source(pageUrl, linkUrl, nearby),
  };
}

async function show({ message, url }, notify = true) {
  await chrome.storage.session.set({ result: { message, url } });
  await chrome.action.setTitle({ title: `Taste · ${message}` });
  if (notify) await chrome.action.openPopup().catch(() => {});
}

let operations = Promise.resolve();
let generation = 0;
function run(operation) {
  const current = generation;
  operations = operations.then(async () => {
    await restricted;
    if (current === generation) await operation(() => current === generation);
  }).catch(() => show({ message: 'Couldn’t save this item. Try again.' }));
  return operations;
}

function resume() {
  return run(async active => {
    const result = await deliver(active);
    if (result) await show(result, false);
  });
}

chrome.runtime.onStartup.addListener(resume);
chrome.runtime.onInstalled.addListener(resume);
chrome.alarms.onAlarm.addListener(event => event.name === alarm && resume());

chrome.runtime.onMessage.addListener((message, sender) => {
  if (sender.url !== chrome.runtime.getURL('status.html')) return;
  if (message === 'connect') {
    run(async active => {
      try {
        await signIn();
      } catch {
        return show({ message: 'Couldn’t connect. Sign in with the original Taste account.' });
      }
      await show(await deliver(active) ?? { message: 'Connected to Taste' });
    });
  } else if (message === 'disconnect') {
    generation++;
    run(async () => {
      await chrome.storage.local.remove(['owner', 'token', ...await pendingKeys()]);
      await chrome.alarms.clear(alarm);
      await show({ message: 'Disconnected from Taste' });
    });
  }
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  const kind = info.menuItemId;
  if (!['image', 'url', 'viewport', 'region'].includes(kind)) return;
  try {
    await restricted;
    const initial = await chrome.storage.local.get('owner');
    let pick;
    if (kind === 'url') {
      const url = new URL(info.pageUrl);
      if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('Unsupported URL');
      pick = { kind, pageUrl: info.pageUrl, requestId: crypto.randomUUID() };
    } else if (kind === 'image') pick = await pickImage(info, tab);
    else pick = await screenshot(kind, info.pageUrl, tab);
    if (!pick) return;
    return run(async active => {
      let { owner } = await chrome.storage.local.get('owner');
      if (initial.owner && initial.owner !== owner) return;
      if (!owner) {
        try {
          ({ owner } = await signIn());
        } catch {
          return show({ message: 'Sign-in cancelled. Nothing saved.' });
        }
      }
      await enqueue(pick, owner);
      await chrome.storage.session.set({ result: { message: 'Waiting to send' } });
      const result = await deliver(active, pick.requestId);
      if (result) await show(result);
    });
  } catch {
    await show({ message: 'Couldn’t capture this item. Right-click to try again.' });
  }
});
