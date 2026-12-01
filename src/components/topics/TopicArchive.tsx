import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import ArchiveArtifact from './ArchiveArtifact';
import ArchiveInspector from './ArchiveInspector';
import type { ArchiveIntent, ArchiveKindFilter, ArchiveSave, PaletteToken, TopicLearning } from './archive-utils';
import { filterSavesByKind, guidanceFor, hostOf, intentMeta, intentOrder, kindLabelFor, kindOptionsFor, sortSavesForIntent } from './archive-utils';

interface TopicArchiveProps {
  topicName: string;
  saves: ArchiveSave[];
  learnings: TopicLearning[];
  paletteTokens: PaletteToken[];
}

function useSaveInspector(items: ArchiveSave[]) {
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [closing, setClosing] = useState(false);
  const triggerRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const wasOpenRef = useRef(false);

  const selectedIndex = selectedSlug ? items.findIndex((save) => save.slug === selectedSlug) : -1;
  const selected = selectedIndex >= 0 ? items[selectedIndex] : null;

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const open = useCallback((slug: string, event?: MouseEvent<HTMLElement>) => {
    if (event && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)) return;
    event?.preventDefault();
    clearCloseTimer();
    triggerRef.current = event?.currentTarget ?? null;
    setClosing(false);
    setSelectedSlug(slug);
  }, [clearCloseTimer]);

  const close = useCallback(() => {
    if (!selectedSlug || closing) return;
    setClosing(true);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      setSelectedSlug(null);
      setClosing(false);
      window.setTimeout(() => triggerRef.current?.focus(), 0);
    }, reduced ? 0 : 140);
  }, [selectedSlug, closing]);

  const step = useCallback((direction: number) => {
    if (!items.length) return;
    setSelectedSlug((current) => {
      const index = current ? items.findIndex((save) => save.slug === current) : -1;
      const nextIndex = index < 0 ? 0 : (index + direction + items.length) % items.length;
      return items[nextIndex].slug;
    });
  }, [items]);

  useEffect(() => {
    if (selectedSlug && !items.some((save) => save.slug === selectedSlug)) {
      clearCloseTimer();
      setSelectedSlug(null);
      setClosing(false);
    }
  }, [items, selectedSlug, clearCloseTimer]);

  useEffect(() => {
    if (!selectedSlug) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedSlug]);

  useEffect(() => {
    let focusTimer: number | undefined;
    if (selectedSlug && !wasOpenRef.current) {
      focusTimer = window.setTimeout(() => closeButtonRef.current?.focus(), 0);
    }
    wasOpenRef.current = Boolean(selectedSlug);
    return () => {
      if (focusTimer !== undefined) window.clearTimeout(focusTimer);
    };
  }, [selectedSlug]);

  useEffect(() => {
    if (!selectedSlug) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        close();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        event.stopPropagation();
        step(1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        event.stopPropagation();
        step(-1);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [selectedSlug, close, step]);

  useEffect(() => clearCloseTimer, [clearCloseTimer]);

  return { selected, open, close, step, closing, closeButtonRef };
}

export default function TopicArchive({ topicName, saves, learnings, paletteTokens }: TopicArchiveProps) {
  const [intent, setIntent] = useState<ArchiveIntent>('examples');
  const [kind, setKind] = useState<ArchiveKindFilter>('all');

  const orderedSaves = useMemo(() => sortSavesForIntent(saves, intent), [saves, intent]);
  const visibleSaves = useMemo(() => filterSavesByKind(orderedSaves, kind), [orderedSaves, kind]);
  const kindOptions = useMemo(() => kindOptionsFor(saves), [saves]);
  const showFilters = kindOptions.length > 2;
  const spotlight = orderedSaves[0];
  const spotlightGuidance = spotlight ? guidanceFor(spotlight) : null;
  const inspector = useSaveInspector(visibleSaves);

  const chooseIntent = (nextIntent: ArchiveIntent) => {
    if (nextIntent !== intent) inspector.close();
    setIntent(nextIntent);
  };

  const chooseKind = (nextKind: ArchiveKindFilter) => {
    if (nextKind !== kind) inspector.close();
    setKind(nextKind);
  };

  return (
    <section className="topic-archive" aria-labelledby="topic-archive-heading">
      <div className="topic-intent">
        <div className="topic-intent-copy">
          <span>Choose a way in</span>
          <h2 id="topic-archive-heading">What are you trying to do?</h2>
        </div>
        <div className="topic-intent-options" role="group" aria-label={`Browse ${topicName} by intent`}>
          {intentOrder.map((item) => (
            <button
              key={item}
              type="button"
              data-intent={item}
              className={intent === item ? 'on' : ''}
              aria-pressed={intent === item}
              onClick={() => chooseIntent(item)}
            >
              <b>{intentMeta[item].label}</b>
              <span>{intentMeta[item].description}</span>
            </button>
          ))}
        </div>
      </div>

      {spotlight && spotlightGuidance && (
        <div className="topic-recommendation" aria-live="polite">
          <span>Recommended start</span>
          <a href={`/${spotlight.slug}`} onClick={(event) => inspector.open(spotlight.slug, event)}>{spotlight.title}</a>
          <p>{spotlightGuidance.useFor}</p>
        </div>
      )}

      <div className="topic-archive-toolbar">
        <h2>Evidence wall <span>{visibleSaves.length}</span></h2>
        {showFilters && (
          <div className="topic-kind-filters" role="group" aria-label="Filter evidence by kind">
            {kindOptions.map((option) => (
              <button
                key={option.id}
                type="button"
                className={kind === option.id ? 'on' : ''}
                aria-pressed={kind === option.id}
                onClick={() => chooseKind(option.id)}
              >
                {option.label} <span>{option.count}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className={`topic-archive-wall wall-count-${Math.min(visibleSaves.length, 3)}`}>
        {visibleSaves.map((save) => {
          const guidance = guidanceFor(save);
          const lessons = learnings.filter((learning) => learning.sourceSlug === save.slug);
          return (
            <a
              key={save.slug}
              className="topic-archive-card"
              href={`/${save.slug}`}
              aria-haspopup="dialog"
              onClick={(event) => inspector.open(save.slug, event)}
            >
              <div className="topic-archive-card-visual" aria-hidden="true">
                <ArchiveArtifact save={save} paletteTokens={paletteTokens} lessons={lessons} />
              </div>
              <div className="topic-archive-card-copy">
                <span className="topic-archive-card-meta">
                  <span>{kindLabelFor(save)}</span>
                  <span>{hostOf(save.source)}</span>
                </span>
                <b>{save.title}</b>
                <span className="topic-archive-card-steal">{guidance.steal}</span>
              </div>
            </a>
          );
        })}
      </div>

      <section className="topic-lessons" aria-labelledby="topic-lessons-heading">
        <div className="topic-lessons-heading">
          <span>Proof</span>
          <h2 id="topic-lessons-heading">What the evidence adds up to</h2>
        </div>
        {learnings.length ? (
          <ol>
            {learnings.map((learning, index) => (
              <li key={`${learning.sourceSlug}-${learning.title}`}>
                <span className="topic-lesson-number">{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <b>{learning.title}</b>
                  <p>{learning.detail}</p>
                </div>
                <a href={`/${learning.sourceSlug}`}>from {learning.sourceTitle} →</a>
              </li>
            ))}
          </ol>
        ) : (
          <div className="topic-lessons-empty">
            <b>No written lessons yet.</b>
            <p>Saves appear here first. A rule is added when one of them teaches something repeatable.</p>
          </div>
        )}
      </section>

      {inspector.selected && (
        <ArchiveInspector
          save={inspector.selected}
          paletteTokens={paletteTokens}
          lessons={learnings}
          closing={inspector.closing}
          close={inspector.close}
          step={inspector.step}
          closeButtonRef={inspector.closeButtonRef}
        />
      )}
    </section>
  );
}
