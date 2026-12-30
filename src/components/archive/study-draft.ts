export interface Capture {
  id: string;
  kind: 'image' | 'url' | 'viewport' | 'region';
  title?: string;
  pageUrl?: string;
  mediaUrl?: string;
  credit?: { name?: string; handle?: string; profileUrl?: string };
  media: string | null;
  preview: 'pending' | 'ready' | 'blocked' | 'failed';
  version: number;
  capturedAt: string;
  via: 'dots' | 'grok-bot' | 'chrome' | 'owner';
}

export async function studyDraft(item: Capture, why: string, readImage: (path: string) => Promise<string>) {
  if (!why.trim()) return null;
  if (!item.media && item.kind !== 'url') throw new Error('Missing capture image');
  return {
    capture: `/captures/${item.id}`,
    version: item.version,
    kind: item.kind,
    title: item.title,
    source: item.pageUrl ?? item.mediaUrl ?? null,
    mediaUrl: item.mediaUrl,
    credit: item.credit ?? null,
    why,
    image: item.media ? await readImage(item.media) : null,
  };
}
