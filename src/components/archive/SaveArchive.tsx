import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Eye } from 'lucide-react';
import { FluidProvider } from '@/lib/fluid-provider';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardFooter, CardGroup, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsItem, TabsPanel } from '@/components/ui/tabs';
import { SearchInput } from '@/components/SearchInput';
import { thumbSizeFor } from '@/data/thumbs';
import { useFlipList } from '@/lib/use-flip-list';
import { CaptureCover, CaptureDetail, describeCapture, useCaptures } from './Captures';

interface ArchiveCard {
  slug: string;
  title: string;
  kind: string;
  why: string;
  topics: string[];
  topicLabels: string;
  thumb?: string;
  palette?: boolean;
}

interface TopicFilter {
  id: string;
  label: string;
  count: number;
}

interface SaveArchiveProps {
  saves: ArchiveCard[];
  /** "all" first, then each topic with its number of saves. */
  topics: TopicFilter[];
  paletteTokens: [string, string, number][];
}

function Cover({ save, paletteTokens, eager }: { save: ArchiveCard; paletteTokens: SaveArchiveProps['paletteTokens']; eager?: boolean }) {
  if (save.palette) {
    return (
      <div className="save-cover palthumb" aria-hidden="true">
        {paletteTokens.map(([token, color, share]) => <i key={token} style={{ background: color, flex: Math.max(share, 1) }} />)}
      </div>
    );
  }
  if (!save.thumb) return <div className="save-cover" aria-hidden="true" />;
  const [width, height] = thumbSizeFor(save.thumb);
  return <img className="save-cover" src={save.thumb} alt="" width={width} height={height} loading={eager ? 'eager' : 'lazy'} decoding="async" />;
}

// The grid follows the content pane (1, 2, then 3 columns). CSS sets the
// tracks before hydration; the measured count keeps the group's 2-D hover
// in step with what is on screen.
function useColumns() {
  const ref = useRef<HTMLDivElement>(null);
  const [columns, setColumns] = useState(1);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width;
      setColumns(width >= 780 ? 3 : width >= 480 ? 2 : 1);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { ref, columns };
}

export default function SaveArchive({ saves, topics, paletteTokens }: SaveArchiveProps) {
  const { receipt, items: captures, unavailable, refresh } = useCaptures();
  const [filter, setFilter] = useState({ query: '', topic: 'all' });
  const { query, topic } = filter;
  const filterId = useId();
  const [preview, setPreview] = useState<{ save: ArchiveCard; open: boolean } | null>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const { ref, columns } = useColumns();
  const capture = useFlipList(ref);
  // Measure the cards right before the filter changes, so they move to their new places.
  const setArchiveFilter = (next: Partial<{ query: string; topic: string }>) => {
    capture();
    setFilter((current) => ({ ...current, ...next }));
  };
  const topicIndex = topics.findIndex((item) => item.id === topic);

  const needle = query.trim().toLowerCase();
  const visible = saves.filter((save) =>
    (topic === 'all' || save.topics.includes(topic)) &&
    `${save.title} ${save.why} ${save.kind} ${save.topicLabels}`.toLowerCase().includes(needle));
  const privateSaves = topic === 'all' ? captures.flatMap(item => {
    const info = describeCapture(item);
    return [info.title, info.kind, info.credit, info.source].join(' ').toLowerCase().includes(needle)
      ? [{ item, ...info }] : [];
  }) : [];
  const count = privateSaves.length + visible.length;

  // A filter restored by the back/forward cache must match the empty search field.
  useEffect(() => {
    const reset = (event: PageTransitionEvent) => { if (event.persisted) setFilter({ query: '', topic: 'all' }); };
    addEventListener('pageshow', reset);
    return () => removeEventListener('pageshow', reset);
  }, []);

  if (receipt) return <FluidProvider><CaptureDetail item={captures[0]} unavailable={unavailable} onRefresh={refresh} /></FluidProvider>;

  return (
    <FluidProvider>
      <section className="save-archive" aria-labelledby="archive-heading">
        <header className="archive-heading">
          <h2 id="archive-heading">{topics[topicIndex].label}</h2>
          <p role="status">{count} {count === 1 ? 'save' : 'saves'}</p>
        </header>
        <div className="archive-tools">
          <form role="search" autoComplete="off" onSubmit={(event) => event.preventDefault()}>
            <SearchInput
              enterKeyHint="search"
              placeholder="Search saves"
              aria-label="Search saves"
              value={query}
              onValueChange={(next) => setArchiveFilter({ query: next })}
            />
          </form>
          <Tabs aria-label="Filter by topic" idPrefix={filterId} selectedIndex={topicIndex}
            onSelect={(index) => setArchiveFilter({ topic: topics[index].id })}>
            {topics.map((item, index) => (
              <TabsItem key={item.id} index={index} label={item.id === 'all' ? `All ${item.count + captures.length}` : `${item.label} ${item.count}`} />
            ))}
          </Tabs>
        </div>
        <TabsPanel ref={ref} index={topicIndex} selectedIndex={topicIndex} idPrefix={filterId} className="save-grid-frame">
          {count > 0 && (
            <CardGroup columns={columns} separated border="outlined" className="save-grid">
              {privateSaves.map(({ item, kind, title, host, credit }) => (
                <Card key={item.id} data-flip-key={item.id} href={`/captures/${item.id}`} label={`Open private save: ${title}`} className="save-card capture-card">
                  <CaptureCover item={item} onRefresh={refresh} />
                  <CardHeader>
                    <p className="save-kind">{kind}</p>
                    <h3><CardTitle>{title}</CardTitle></h3>
                    <CardDescription>{host && host !== title ? `${host} · ` : ''}{credit}</CardDescription>
                    <p className="save-topics">Add why</p>
                  </CardHeader>
                </Card>
              ))}
              {visible.map((save) => (
                <Card key={save.slug} data-flip-key={save.slug} href={`/${save.slug}/`} label={`Read ${save.title}`} className="save-card">
                  <Cover save={save} paletteTokens={paletteTokens} />
                  <CardHeader>
                    <p className="save-kind">{save.kind}</p>
                    <h3><CardTitle>{save.title}</CardTitle></h3>
                    <CardDescription>{save.why}</CardDescription>
                    <p className="save-topics">{save.topicLabels}</p>
                  </CardHeader>
                  <CardFooter>
                    <Button
                      variant="tertiary"
                      leadingIcon={Eye}
                      aria-haspopup="dialog"
                      aria-label={`Preview ${save.title}`}
                      onClick={(event) => {
                        openerRef.current = event.currentTarget;
                        setPreview({ save, open: true });
                      }}
                    >
                      Preview
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </CardGroup>
          )}
          {count === 0 && (
            <div className="archive-empty" data-flip-key="empty">
              <h3>No matching saves</h3>
              <p>{query.trim() ? <>Nothing matches “{query.trim()}”. Try another word or topic.</> : 'Try another topic.'}</p>
              <Button variant="tertiary" onClick={() => setArchiveFilter({ query: '', topic: 'all' })}>Reset filters</Button>
            </div>
          )}
        </TabsPanel>
      </section>

      {preview && (
        <Dialog open={preview.open} onOpenChange={(open) => { if (!open) setPreview({ ...preview, open: false }); }}>
          <DialogContent
            size="lg"
            className="save-preview"
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              titleRef.current?.focus({ preventScroll: true });
            }}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              openerRef.current?.focus({ preventScroll: true });
            }}
          >
            <p className="save-preview-label"><BookOpen size={16} aria-hidden="true" /> Save preview</p>
            <Cover save={preview.save} paletteTokens={paletteTokens} eager />
            <p className="save-kind">{preview.save.kind}</p>
            <DialogTitle ref={titleRef} tabIndex={-1}>{preview.save.title}</DialogTitle>
            <DialogDescription>{preview.save.why}</DialogDescription>
            <p className="save-topics">{preview.save.topicLabels}</p>
            <Button asChild trailingIcon={ArrowRight}>
              <a href={`/${preview.save.slug}/`}>Read the full save</a>
            </Button>
          </DialogContent>
        </Dialog>
      )}
    </FluidProvider>
  );
}
