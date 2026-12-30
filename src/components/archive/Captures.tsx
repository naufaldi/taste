import { useEffect, useState, useSyncExternalStore } from 'react';
import { Link2, ImageOff } from 'lucide-react';
import { ArticleLinks, BackLink } from '../ArticleActions';

interface Capture {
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

const kinds = { image: 'Image', url: 'Link', viewport: 'Screenshot', region: 'Region' };
const clients = { dots: 'dots', 'grok-bot': 'Grok Bot', chrome: 'Chrome', owner: 'Taste' };

export function describeCapture(item: Capture) {
  const source = item.pageUrl ?? item.mediaUrl;
  const host = source && new URL(source).hostname;
  const credit = [item.credit?.name, item.credit?.handle].filter(Boolean).join(' ')
    || item.credit?.profileUrl || 'Credit needed';
  const kind = `${kinds[item.kind]} · Private${item.version > 1 ? ` · Version ${item.version}` : ''}`;
  return { source, host, credit, kind, title: item.title ?? host ?? 'Uploaded image' };
}

export function CaptureCover({ item, detail = false }: { item: Capture; detail?: boolean }) {
  const [broken, setBroken] = useState(false);
  if (item.media && !broken) {
    return <img className={detail ? 'heroimg' : 'save-cover'} src={item.media}
      loading={detail ? 'eager' : 'lazy'} alt={detail ? describeCapture(item).title : ''} onError={() => setBroken(true)} />;
  }
  const pending = item.preview === 'pending';
  const Icon = pending ? Link2 : ImageOff;
  return (
    <div className="save-cover capture-placeholder">
      <Icon size={20} aria-hidden="true" />
      {pending ? 'Preview pending' : item.preview === 'blocked' ? 'Preview blocked' : 'Preview unavailable'}
    </div>
  );
}

async function read<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(path, { signal, cache: 'no-store', redirect: 'error' });
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw new Error();
  return response.json();
}

async function list(signal: AbortSignal) {
  const items: Capture[] = [];
  let path = '/api/captures';
  do {
    const page = await read<{ items: Capture[]; cursor: string | null }>(path, signal);
    items.push(...page.items);
    path = page.cursor ? `/api/captures?cursor=${encodeURIComponent(page.cursor)}` : '';
  } while (path);
  return items;
}

const subscribe = () => () => {};
const receiptId = () => document.documentElement.dataset.receipt;

export function useCaptures() {
  const receipt = useSyncExternalStore(subscribe, receiptId, () => undefined);
  const [view, setView] = useState<{ items: Capture[]; unavailable?: boolean }>({ items: [] });
  useEffect(() => {
    const id = receiptId();
    let request: AbortController | undefined;
    let timer: number;
    function stop() {
      request?.abort();
      clearTimeout(timer);
    }
    async function refresh() {
      stop();
      if (document.hidden) return;
      request = new AbortController();
      const { signal } = request;
      try {
        const items = id ? [await read<Capture>(`/api/captures/${id}`, signal)] : await list(signal);
        if (items.some(item => !item.capturedAt)) throw new Error();
        if (!signal.aborted) {
          setView({ items });
          if (!id) timer = window.setTimeout(refresh, 30000);
        }
      } catch {
        if (!signal.aborted) setView({ items: [], unavailable: true });
      }
    }
    function visibilityChanged() {
      if (document.hidden) {
        stop();
        setView({ items: [] });
      } else void refresh();
    }
    void refresh();
    document.addEventListener('visibilitychange', visibilityChanged);
    return () => {
      stop();
      document.removeEventListener('visibilitychange', visibilityChanged);
    };
  }, []);
  return { receipt, ...view };
}

export function CaptureDetail({ item, unavailable }: { item?: Capture; unavailable?: boolean }) {
  if (!item) return (
    <div className="dhead">
      <BackLink href="/" label="Index" />
      <p role="status">{unavailable ? 'This private save is unavailable.' : 'Loading private save…'}</p>
    </div>
  );
  const { source, kind, credit, title } = describeCapture(item);
  return (
    <article className="capture-detail">
      <BackLink href="/" label="Index" />
      <div className="dhead">
        <span className="type-label">{kind}</span>
        <h1>{title}</h1>
        {source && <p>{source}</p>}
        <p>{credit} · Saved via {clients[item.via]} · <time dateTime={item.capturedAt}>{new Date(item.capturedAt).toLocaleDateString()}</time></p>
        <ArticleLinks source={source} topics={[]} />
      </div>
      <CaptureCover item={item} detail />
      <p className="save-topics">Add why</p>
    </article>
  );
}
