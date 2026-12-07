import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Eye } from 'lucide-react';
import { FluidProvider } from '@/lib/fluid-provider';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardFooter, CardGroup, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { thumbSizeFor } from '@/data/thumbs';
import { useFlipList } from '@/lib/use-flip-list';
import { onArchiveWillChange, setArchiveFilter, useArchiveFilter } from './archive-store';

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

interface SaveArchiveProps {
  saves: ArchiveCard[];
  topicLabels: Record<string, string>;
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

export default function SaveArchive({ saves, topicLabels, paletteTokens }: SaveArchiveProps) {
  const { query, topic } = useArchiveFilter();
  const [preview, setPreview] = useState<{ save: ArchiveCard; open: boolean } | null>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const { ref, columns } = useColumns();
  const capture = useFlipList(ref);
  useEffect(() => onArchiveWillChange(capture), [capture]);

  const needle = query.trim().toLowerCase();
  const visible = saves.filter((save) =>
    (topic === 'all' || save.topics.includes(topic)) &&
    `${save.title} ${save.why} ${save.kind} ${save.topicLabels}`.toLowerCase().includes(needle));

  // A filter restored by the back/forward cache must match the empty search field.
  useEffect(() => {
    const reset = (event: PageTransitionEvent) => { if (event.persisted) setArchiveFilter({ query: '', topic: 'all' }); };
    addEventListener('pageshow', reset);
    return () => removeEventListener('pageshow', reset);
  }, []);

  return (
    <FluidProvider>
      <section className="save-archive" aria-labelledby="archive-heading">
        <header className="archive-heading">
          <h2 id="archive-heading" tabIndex={-1}>{topic === 'all' ? 'All saves' : topicLabels[topic]}</h2>
          <p role="status">{visible.length} {visible.length === 1 ? 'save' : 'saves'}</p>
        </header>
        <div ref={ref} className="save-grid-frame">
          {visible.length > 0 && (
            <CardGroup columns={columns} separated border="outlined" className="save-grid">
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
          {visible.length === 0 && (
            <div className="archive-empty" data-flip-key="empty">
              <h3>No matching saves</h3>
              <p>{query.trim() ? <>Nothing matches “{query.trim()}”. Try another word or topic.</> : 'Try another topic.'}</p>
              <Button variant="tertiary" onClick={() => setArchiveFilter({ query: '', topic: 'all' })}>Reset filters</Button>
            </div>
          )}
        </div>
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
