import { pendingKeys } from './outbox.js';

const button = document.querySelector('button');
const disconnect = document.querySelector('#disconnect');
const link = document.querySelector('a');

async function render() {
  const { result } = await chrome.storage.session.get('result');
  const { token, owner } = await chrome.storage.local.get(['token', 'owner']);
  const pending = (await pendingKeys()).length;
  document.querySelector('p').textContent = result?.message || (pending
    ? token ? 'Waiting to send' : 'Sign in to send your waiting saves.'
    : token && owner ? 'Right-click a page to save its link or a screenshot, or right-click an image.'
    : 'Connect Chrome to save links, images and screenshots to your private library.');
  button.hidden = !!(token && owner);
  button.disabled = false;
  disconnect.hidden = !owner;
  disconnect.textContent = pending ? `Disconnect and discard ${pending} waiting ${pending === 1 ? 'save' : 's'}` : 'Disconnect';
  link.hidden = !result?.url || !token;
  if (result?.url) link.href = result.url;
}

button.onclick = () => {
  button.disabled = true;
  chrome.runtime.sendMessage('connect');
};
disconnect.onclick = () => chrome.runtime.sendMessage('disconnect');
chrome.storage.onChanged.addListener(render);
render();
