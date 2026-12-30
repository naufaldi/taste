const button = document.querySelector('button');
const link = document.querySelector('a');

async function render() {
  const { result } = await chrome.storage.session.get('result');
  const { token } = await chrome.storage.local.get('token');
  document.querySelector('p').textContent = result?.message || (token
    ? 'Right-click an image or page to save it to Taste.'
    : 'Connect Chrome to save images and screenshots to your private library.');
  button.hidden = !!token;
  link.hidden = !result?.url;
  if (result?.url) link.href = result.url;
}

button.onclick = () => {
  button.disabled = true;
  chrome.runtime.sendMessage('connect');
};
chrome.storage.onChanged.addListener(render);
render();
