import assert from 'node:assert/strict';
import test from 'node:test';
import { studyDraft, type Capture } from './study-draft.ts';

const item: Capture = Object.freeze({
  id: 'third', version: 2, kind: 'image', via: 'owner', capturedAt: '2026-12-15T12:00:00Z',
  pageUrl: 'https://example.org/post/photo/3', mediaUrl: 'https://example.org/third.png',
  media: '/api/captures/third/media', preview: 'ready',
  credit: { name: 'Example', handle: '@example', profileUrl: 'https://example.org/' },
});

test('empty rationale leaves the capture alone without reading its image', async () => {
  for (const why of ['', ' \n\t']) {
    assert.equal(await studyDraft(item, why, assert.fail), null);
  }
});

test('a private draft keeps the selected version, source, credit, image and owner wording', async () => {
  const draft = await studyDraft(item, '  The gap separates rows. ', async path => {
    assert.equal(path, '/api/captures/third/media');
    return 'data:image/png;base64,AA==';
  });
  assert.deepEqual(draft, {
    capture: '/captures/third', version: 2, kind: 'image', title: undefined,
    source: 'https://example.org/post/photo/3', mediaUrl: 'https://example.org/third.png',
    credit: { name: 'Example', handle: '@example', profileUrl: 'https://example.org/' },
    why: '  The gap separates rows. ', image: 'data:image/png;base64,AA==',
  });
});

test('unavailable image prevents partial export; a pending link needs no image or invented credit', async () => {
  await assert.rejects(studyDraft(item, 'Study this', async () => { throw new Error('Unavailable'); }), /Unavailable/);
  const link = await studyDraft({
    ...item, kind: 'url', preview: 'pending', media: null, mediaUrl: undefined, credit: undefined,
  }, 'Check the link', assert.fail);
  assert.equal(link?.image, null);
  assert.equal(link?.credit, null);
  assert.equal(link?.source, 'https://example.org/post/photo/3');
});
