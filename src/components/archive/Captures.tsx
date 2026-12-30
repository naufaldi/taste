import { useEffect, useState, useSyncExternalStore } from 'react';
import { Link2, ImageOff } from 'lucide-react';
import { ArticleLinks, BackLink } from '../ArticleActions';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { studyDraft, type Capture } from './study-draft';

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

type Refresh = { onRefresh: () => void };

export function CaptureCover({ item, detail = false, onRefresh }: Refresh & { item: Capture; detail?: boolean }) {
  const [broken, setBroken] = useState(false);
  const [retry, setRetry] = useState<'idle' | 'sending' | 'error'>('idle');
  if (item.media && !broken) {
    return <img className={detail ? 'heroimg' : 'save-cover'} src={item.media}
      loading={detail ? 'eager' : 'lazy'} alt={detail ? describeCapture(item).title : ''} onError={() => setBroken(true)} />;
  }
  const pending = item.preview === 'pending';
  const Icon = pending ? Link2 : ImageOff;
  return (
    <div className="save-cover capture-placeholder">
      <Icon size={20} aria-hidden="true" />
      <span role="status">{pending ? 'Preview pending' : item.preview === 'blocked' ? 'Preview blocked'
        : retry === 'error' ? 'Couldn’t retry preview' : item.preview === 'failed' ? 'Preview failed' : 'Preview unavailable'}</span>
      {item.preview === 'blocked' && <span>Use “Save visible area” in Chrome.</span>}
      {item.preview === 'failed' && item.kind === 'url' && (
        <Button className="relative z-30 min-h-11" variant="secondary" loading={retry === 'sending'}
          onClick={async () => {
            if (retry === 'sending') return;
            setRetry('sending');
            try {
              const response = await fetch(`/api/captures/${item.id}/retry`, { method: 'POST', redirect: 'error', mode: 'same-origin' });
              if (response.status !== 204 && response.status !== 409) throw new Error();
              setRetry('idle');
              onRefresh();
            } catch {
              setRetry('error');
            }
          }}>Retry</Button>
      )}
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
  const [revision, setRevision] = useState(0);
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
          if (!id || items.some(item => item.preview === 'pending')) timer = window.setTimeout(refresh, 30000);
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
  }, [revision]);
  return { receipt, ...view, refresh: () => setRevision(value => value + 1) };
}

async function readImage(path: string) {
  const response = await fetch(path, { cache: 'no-store', redirect: 'error', mode: 'same-origin' });
  const blob = await response.blob();
  if (!response.ok || !['image/png', 'image/jpeg', 'image/webp'].includes(blob.type) || !blob.size) throw new Error();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(blob);
  });
}

export function CaptureDetail({ item, unavailable, onRefresh }: Refresh & { item?: Capture; unavailable?: boolean }) {
  const [why, setWhy] = useState('');
  const [status, setStatus] = useState<'idle' | 'preparing' | 'failed'>('idle');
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
      <CaptureCover item={item} onRefresh={onRefresh} detail />
      <form className="capture-study" onSubmit={async event => {
        event.preventDefault();
        if (status === 'preparing') return;
        setStatus('preparing');
        try {
          const draft = await studyDraft(item, why, readImage);
          if (!draft) {
            setStatus('idle');
            return;
          }
          const link = document.createElement('a');
          const url = URL.createObjectURL(new Blob([JSON.stringify(draft)], { type: 'application/json' }));
          link.href = url;
          link.download = 'taste-save.json';
          link.click();
          window.setTimeout(() => URL.revokeObjectURL(url), 1000);
          setStatus('idle');
        } catch {
          setStatus('failed');
        }
      }}>
        <label htmlFor="study-why">Why save this?</label>
        <Input id="study-why" autoComplete="off" aria-describedby="study-help" value={why}
          readOnly={status === 'preparing'} onChange={event => setWhy(event.target.value)} />
        <p id="study-help" className="save-topics">
          Optional. Download a private file for taste-save{item.media ? ' with this image' : ''}. Taste won’t store your note or publish anything.
        </p>
        <Button type="submit" variant="secondary" disabled={!why.trim()} loading={status === 'preparing'}>Download draft</Button>
        {status === 'failed' && <p role="alert">Couldn’t prepare the draft. Your capture is unchanged. Try again.</p>}
      </form>
    </article>
  );
}
