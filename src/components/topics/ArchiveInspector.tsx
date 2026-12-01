import { useRef, type KeyboardEvent, type RefObject } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink, X } from 'lucide-react';
import ArchiveArtifact from './ArchiveArtifact';
import type { ArchiveSave, PaletteToken, TopicLearning } from './archive-utils';
import { guidanceFor, hostOf, kindLabelFor } from './archive-utils';

interface ArchiveInspectorProps {
  save: ArchiveSave;
  paletteTokens: PaletteToken[];
  lessons: TopicLearning[];
  closing: boolean;
  close: () => void;
  step: (direction: number) => void;
  closeButtonRef: RefObject<HTMLButtonElement | null>;
}

const focusableSelector = 'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

export default function ArchiveInspector({
  save,
  paletteTokens,
  lessons,
  closing,
  close,
  step,
  closeButtonRef,
}: ArchiveInspectorProps) {
  const dialogRef = useRef<HTMLElement | null>(null);
  const guidance = guidanceFor(save);
  const connectedLessons = lessons.filter((learning) => learning.sourceSlug === save.slug);

  const trapFocus = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'Tab' || !dialogRef.current) return;

    const focusable = [...dialogRef.current.querySelectorAll<HTMLElement>(focusableSelector)]
      .filter((element) => !element.hasAttribute('disabled') && element.offsetParent !== null);
    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;

    if (event.shiftKey && (active === first || !dialogRef.current.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <div
      className={`topic-inspector-layer${closing ? ' closing' : ''}`}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <article
        className="topic-inspector"
        role="dialog"
        aria-modal="true"
        aria-labelledby="topic-inspector-title"
        aria-describedby="topic-inspector-summary"
        ref={dialogRef}
        onKeyDown={trapFocus}
      >
        <div className="topic-inspector-chrome">
          <div className="topic-inspector-steppers" aria-label="Reference navigation">
            <button type="button" aria-label="Previous reference" onClick={() => step(-1)}>
              <ArrowLeft size={18} strokeWidth={1.8} aria-hidden="true" />
            </button>
            <button type="button" aria-label="Next reference" onClick={() => step(1)}>
              <ArrowRight size={18} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
          <button type="button" className="topic-inspector-close" aria-label="Close inspector" onClick={close} ref={closeButtonRef}>
            <X size={19} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>

        <div className="topic-inspector-body">
          <div className="topic-inspector-visual">
            <ArchiveArtifact save={save} paletteTokens={paletteTokens} lessons={connectedLessons} mode="detail" />
          </div>

          <div className="topic-inspector-copy">
            <span className="topic-inspector-kind">{kindLabelFor(save)}</span>
            <h2 id="topic-inspector-title">{save.title}</h2>
            <p id="topic-inspector-summary" className="topic-inspector-summary">{save.why}</p>

            <div className="topic-inspector-actions">
              <a className="topic-action-primary" href={`/${save.slug}`}>Open dissection</a>
              {save.source && (
                <a className="topic-action-secondary" href={save.source} target="_blank" rel="noopener noreferrer">
                  Original <ExternalLink size={16} strokeWidth={1.8} aria-hidden="true" />
                </a>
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
      </article>
    </div>
  );
}
