import { useRef, type RefObject } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipGroup } from '@/components/ui/tooltip';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import ArchiveArtifact from './ArchiveArtifact';
import type { ArchiveSave, PaletteToken, TopicLearning } from './archive-utils';
import { guidanceFor, hasVisualEvidence, hostOf, kindLabelFor } from './archive-utils';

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
  const titleRef = useRef<HTMLHeadingElement>(null);
  const guidance = guidanceFor(save);
  const connectedLessons = lessons.filter((learning) => learning.sourceSlug === save.slug);
  const split = hasVisualEvidence(save);

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) close(); }}>
      <DialogContent
        size={split ? 'xl' : 'lg'}
        position="top"
        showCloseButton={false}
        className="topic-inspector p-0"
        data-layout={split ? 'split' : 'single'}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          titleRef.current?.focus({ preventScroll: true });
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
          <TooltipGroup>
            {step && (
              <div className="topic-inspector-steppers" role="group" aria-label="Reference navigation">
                {[
                  { label: 'Previous reference', Icon: ArrowLeft, direction: -1 },
                  { label: 'Next reference', Icon: ArrowRight, direction: 1 },
                ].map(({ label, Icon, direction }) => (
                  <Tooltip key={label} content={label} side="bottom">
                    <Button variant="ghost" size="icon" aria-label={label} onClick={() => step(direction)}>
                      <Icon aria-hidden="true" />
                    </Button>
                  </Tooltip>
                ))}
              </div>
            )}
            <Tooltip content="Close inspector" shortcut="Esc" side="bottom">
              <DialogClose asChild>
                <Button variant="ghost" size="icon" className="topic-inspector-close" aria-label="Close inspector">
                  <X aria-hidden="true" />
                </Button>
              </DialogClose>
            </Tooltip>
          </TooltipGroup>
        </div>

        <div className="topic-inspector-body">
          {split && (
            <div className="topic-inspector-visual">
              <ArchiveArtifact save={save} paletteTokens={paletteTokens} mode="detail" />
            </div>
          )}

          <div className="topic-inspector-copy">
            <span className="topic-inspector-kind">{kindLabelFor(save)}</span>
            <DialogTitle ref={titleRef} tabIndex={-1}>{save.title}</DialogTitle>
            <DialogDescription className="topic-inspector-summary">{save.why}</DialogDescription>
            <span className="sr-only" role="status">{save.title}</span>

            {connectedLessons.length > 0 && (
              <section className="topic-inspector-takeaway">
                <h3>What it proves</h3>
                <ol>
                  {connectedLessons.map((learning) => (
                    <li key={learning.title}>
                      <b>{learning.title}</b>
                      <p>{learning.detail}</p>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            <div className="topic-inspector-actions">
              <Button asChild><a href={`/${save.slug}/`}>Open dissection</a></Button>
              {save.source && (
                <Button asChild variant="tertiary" trailingIcon={ExternalLink}>
                  <a href={save.source} target="_blank" rel="noopener noreferrer">Original</a>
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

            {connectedLessons.length === 0 && (
              <p className="topic-inspector-note">No written lesson yet. The reference is useful, but its rule has not been extracted.</p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
