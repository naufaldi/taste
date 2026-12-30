import assert from 'node:assert/strict';
import test from 'node:test';
import { cropBounds, screenshot } from '../../extension/screenshot.js';

test('fractional display scaling keeps only pixels inside the selection', () => {
  const view = { width: 100, height: 80, rect: { x: 1, y: 2, width: 50, height: 25 } };
  assert.deepEqual(cropBounds(view, { width: 125, height: 100 }), [2, 3, 61, 30]);
  assert.deepEqual(cropBounds(view, { width: 200, height: 160 }), [2, 4, 100, 50]);
  assert.throws(() => cropBounds(view, { width: 1, height: 1 }));
});

test('cancel, navigation and switching away and back cannot produce an upload', async t => {
  const pageUrl = 'https://example.org/work#sample';
  const tab = { id: 3, windowId: 7 };
  const geometry = { width: 100, height: 80, scrollX: 0, scrollY: 20, pixelRatio: 2 };
  let url = pageUrl;
  let activated: ((event: { windowId: number; tabId: number }) => void) | undefined;
  let captures = 0;
  let cancel = true;
  Object.assign(globalThis, { chrome: {
    scripting: {
      executeScript({ target }: { target: { documentIds?: string[] } }) {
        if (target.documentIds) {
          assert.deepEqual(target.documentIds, ['original']);
          if (cancel) return [{ result: null }];
        }
        return [{ documentId: 'original', result: { visible: true, url, geometry } }];
      },
    },
    tabs: {
      query: () => [tab],
      onActivated: {
        addListener(listener: typeof activated) { activated = listener; },
        removeListener() { activated = undefined; },
      },
      captureVisibleTab() {
        captures++;
        activated?.({ windowId: 7, tabId: 4 });
        activated?.({ windowId: 7, tabId: 3 });
        return 'data:image/png;base64,iVBORw0KGgo=';
      },
    },
  } });
  t.after(() => { Reflect.deleteProperty(globalThis, 'chrome'); });
  assert.equal(await screenshot('region', pageUrl, tab), undefined);
  cancel = false;
  url = 'https://example.org/other';
  await assert.rejects(screenshot('viewport', pageUrl, tab), /Page changed/);
  await assert.rejects(screenshot('viewport', 'chrome://settings', tab), /Unsupported URL/);
  assert.equal(captures, 0);
  url = pageUrl;
  await assert.rejects(screenshot('viewport', pageUrl, tab), /View changed/);
  assert.equal(captures, 1);
  assert.equal(activated, undefined);
});
