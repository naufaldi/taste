import { taste } from './capture.js';

const encode = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const random = () => encode(crypto.getRandomValues(new Uint8Array(32)));

export async function signIn() {
  await chrome.storage.local.remove('token');
  const state = random();
  const verifier = random();
  const challenge = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  const url = new URL('/api/chrome/authorize', taste);
  url.search = new URLSearchParams({
    state, code_challenge: encode(new Uint8Array(challenge)), code_challenge_method: 'S256',
  });
  const redirect = new URL(await chrome.identity.launchWebAuthFlow({ url: url.href, interactive: true }));
  const code = redirect.searchParams.get('code');
  if (`${redirect.origin}${redirect.pathname}` !== chrome.identity.getRedirectURL() ||
      !code || redirect.searchParams.get('state') !== state) throw new Error('Sign-in cancelled');
  const response = await fetch(`${taste}/api/chrome/token`, {
    method: 'POST', credentials: 'omit', redirect: 'error', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, code_verifier: verifier }), signal: AbortSignal.timeout(15000),
  });
  if (response.status !== 201) throw new Error('Sign-in failed');
  const { token, owner } = await response.json();
  if (typeof token !== 'string' || !/^[\w-]{32,128}$/.test(token)) throw new Error('Invalid grant');
  if (typeof owner !== 'string' || !/^[a-f0-9]{64}$/.test(owner)) throw new Error('Invalid owner');
  const previous = await chrome.storage.local.get('owner');
  if (previous.owner && previous.owner !== owner) throw new Error('Different owner');
  await chrome.storage.local.set({ token, owner });
  return { token, owner };
}
