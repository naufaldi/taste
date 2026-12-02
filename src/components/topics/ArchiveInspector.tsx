import { useRef, type RefObject } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink, X } from 'lucide-react';
import { Tooltip } from 'radix-ui';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import ArchiveArtifact from './ArchiveArtifact';
import type { ArchiveSave, PaletteToken, TopicLearning } from './archive-utils';
import { guidanceFor, hostOf, kindLabelFor } from './archive-utils';

interface ArchiveInspectorProps {
  save: ArchiveSave;
  paletteTokens: PaletteToken[];
  lessons: TopicLearning[];
  open: boolean;
  close: () => void;
  step?: (direction: number) => void;
  triggerRef: RefObject<HTMLAnchorElement | null>;
}

export default function ArchiveInspector({
  save,
  paletteTokens,
  lessons,
  open,
  close,
  step,
  triggerRef,
}: ArchiveInspectorProps) {
  const title = useRef<HTMLHeadingElement>(null);
  const guidance = guidanceFor(save);
  const connectedLessons = lessons.filter((learning) => learning.sourceSlug === save.slug);

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) close(); }}>
      <DialogContent
        className="topic-inspector"
        aria-modal="true"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          title.current?.focus({ preventScroll: true });
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          triggerRef.current?.focus({ preventScroll: true });
        }}
        onKeyDown={(event) => {
          if (!step || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
          event.preventDefault();
          step(event.key === 'ArrowLeft' ? -1 : 1);
        }}
      >
        <div className="topic-inspector-chrome">
          <Tooltip.Provider delayDuration={350} disableHoverableContent>
            {step && (
              <div className="topic-inspector-steppers" role="group" aria-label="Reference navigation">
                {[
                  { label: 'Previous reference', Icon: ArrowLeft, direction: -1 },
                  { label: 'Next reference', Icon: ArrowRight, direction: 1 },
                ].map(({ label, Icon, direction }) => (
                  <Tooltip.Root key={label}>
                    <Tooltip.Trigger asChild>
                      <Button variant="ghost" size="icon" aria-label={label} onClick={() => step(direction)}>
                        <Icon strokeWidth={1.8} aria-hidden="true" />
                      </Button>
                    </Tooltip.Trigger>
                    <Tooltip.Portal>
                      <Tooltip.Content className="topic-inspector-tooltip" side="bottom" sideOffset={4} onEscapeKeyDown={close}>
                        {label}
                      </Tooltip.Content>
                    </Tooltip.Portal>
                  </Tooltip.Root>
                ))}
              </div>
            )}
            <Tooltip.Root>
              <Tooltip.Trigger asChild>
                <DialogClose asChild>
                  <Button variant="ghost" size="icon" className="topic-inspector-close" aria-label="Close inspector">
                    <X strokeWidth={1.8} aria-hidden="true" />
                  </Button>
                </DialogClose>
              </Tooltip.Trigger>
              <Tooltip.Portal>
                <Tooltip.Content className="topic-inspector-tooltip" side="bottom" sideOffset={4} onEscapeKeyDown={close}>
                  Close inspector
                </Tooltip.Content>
              </Tooltip.Portal>
            </Tooltip.Root>
          </Tooltip.Provider>
        </div>

        <div className="topic-inspector-body">
          <div className="topic-inspector-visual">
            <ArchiveArtifact save={save} paletteTokens={paletteTokens} lessons={connectedLessons} mode="detail" />
          </div>

          <div className="topic-inspector-copy">
            <span className="topic-inspector-kind">{kindLabelFor(save)}</span>
            <DialogTitle ref={title} tabIndex={-1}>{save.title}</DialogTitle>
            <DialogDescription className="topic-inspector-summary">{save.why}</DialogDescription>
            <span className="sr-only" role="status">{save.title}</span>

            <div className="topic-inspector-actions">
              <Button asChild size="lg"><a href={`/${save.slug}/`}>Open dissection</a></Button>
              {save.source && (
                <Button asChild variant="outline" size="lg">
                  <a href={save.source} target="_blank" rel="noopener noreferrer">
                    Original <ExternalLink strokeWidth={1.8} aria-hidden="true" />
                  </a>
                </Button>
              )}
            </div>

            <dl className="topic-inspector-facts">
              <div>
                <dt>Source</dt>
                <dd>{hostOf(save.source)}</dd>
              </div>
              <div>
                <dt>Role</dt>
                <dd>{save.relationship === 'proof' ? 'Learning proof' : 'Topic evidence'}</dd>
              </div>
              <div>
                <dt>Open it when</dt>
                <dd>{guidance.useFor}</dd>
              </div>
              <div>
                <dt>What to steal</dt>
                <dd>{guidance.steal}</dd>
              </div>
              <div>
                <dt>Topics</dt>
                <dd>{save.topicLabels.join(' · ')}</dd>
              </div>
            </dl>

            <section className="topic-inspector-proof" aria-label="Connected lessons">
              <h3>What it proves</h3>
              {connectedLessons.length ? (
                <ol>
                  {connectedLessons.map((learning) => (
                    <li key={learning.title}>
                      <b>{learning.title}</b>
                      <p>{learning.detail}</p>
                    </li>
                  ))}
                </ol>
              ) : (
                <p>No written lesson yet. The reference is useful, but its rule has not been extracted.</p>
              )}
            </section>

          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
