import { ExpiredAccess, readImage, save, TemporaryFailure } from './capture.js';

export const alarm = 'send-captures';
const prefix = 'pending:';
const lifetime = 29 * 86400000;

export async function pendingKeys() {
  return (await chrome.storage.local.getKeys()).filter(key => key.startsWith(prefix));
}

async function schedule() {
  await chrome.alarms.create(alarm, { periodInMinutes: 1 });
}

export async function enqueue(pick, owner) {
  await schedule();
  await chrome.storage.local.set({
    [prefix + pick.requestId]: { owner, pick, expires: Date.now() + lifetime },
  });
}

export async function deliver(active, requestId) {
  const local = chrome.storage.local;
  const keys = requestId ? [prefix + requestId] : await pendingKeys();
  if (!keys.length) {
    await chrome.alarms.clear(alarm);
    return;
  }
  const { owner, token } = await local.get(['owner', 'token']);
  const expired = { message: 'Sign in to send your waiting saves.' };
  if (!owner || !token) {
    await chrome.alarms.clear(alarm);
    return expired;
  }
  await schedule();
  let result;
  let failure;
  for (const key of keys) {
    const entry = (await local.get(key))[key];
    if (!active()) return;
    if (!entry || entry.owner !== owner) continue;
    const { pick } = entry;
    try {
      if (entry.expires <= Date.now()) throw new Error('Expired capture');
      if (pick.kind === 'image' && !pick.image) {
        pick.image = await readImage(pick.mediaUrl);
        await local.set({ [key]: entry });
        if (!active()) return;
      }
      const receipt = await save(pick, token);
      const message = receipt.status === 'already_saved' ? 'Already saved'
        : receipt.status === 'version' ? `Saved as version ${receipt.version}` : 'Saved';
      result = { message, url: receipt.url };
    } catch (error) {
      if (error instanceof ExpiredAccess) {
        await local.remove('token');
        await chrome.alarms.clear(alarm);
        return expired;
      }
      if (error instanceof TemporaryFailure) {
        failure ??= { message: 'Waiting to send' };
        continue;
      }
      failure = { message: 'Couldn’t save this item. Right-click to try again.' };
    }
    await local.remove(key);
  }
  if (!(await pendingKeys()).length) await chrome.alarms.clear(alarm);
  return failure ?? result;
}
