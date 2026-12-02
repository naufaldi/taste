import { useId, useMemo, useRef, useState, type MouseEvent } from 'react';
import { LayoutGroup, motion, useReducedMotion } from 'motion/react';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { useFluidHover } from '@/components/ui/fluid-hover';
import { spring } from '@/components/ui/springs';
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

export default function TopicArchive({ topicName, saves, learnings, paletteTokens }: TopicArchiveProps) {
  const [intent, setIntent] = useState<ArchiveIntent>('examples');
  const [kind, setKind] = useState<ArchiveKindFilter>('all');
  const [inspector, setInspector] = useState<{ slug: string; open: boolean } | null>(null);
  const triggerRef = useRef<HTMLAnchorElement>(null);
  const intentGroup = useRef<HTMLDivElement>(null);
  const filterGroup = useRef<HTMLDivElement>(null);
  const intentHover = useFluidHover(intentGroup);
  const filterHover = useFluidHover(filterGroup);
  const filterLayout = useId();
  const reducedMotion = useReducedMotion();

  const orderedSaves = useMemo(() => sortSavesForIntent(saves, intent), [saves, intent]);
  const visibleSaves = useMemo(() => filterSavesByKind(orderedSaves, kind), [orderedSaves, kind]);
  const kindOptions = useMemo(() => kindOptionsFor(saves), [saves]);
  const showFilters = kindOptions.length > 2;
  const spotlight = orderedSaves[0];
  const spotlightGuidance = spotlight ? guidanceFor(spotlight) : null;
  const inspected = saves.find((save) => save.slug === inspector?.slug);

  const openInspector = (slug: string, event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    triggerRef.current = event.currentTarget;
    setInspector({ slug, open: true });
  };

  const step = (direction: number) => {
    setInspector((current) => {
      if (!current?.open || visibleSaves.length < 2) return current;
      const index = visibleSaves.findIndex((save) => save.slug === current.slug);
      const next = index < 0 ? 0 : (index + direction + visibleSaves.length) % visibleSaves.length;
      return { slug: visibleSaves[next].slug, open: true };
    });
  };

  return (
    <section className="topic-archive" aria-labelledby="topic-archive-heading">
      <div className="topic-intent">
        <div className="topic-intent-copy">
          <h2 id="topic-archive-heading">What are you trying to do?</h2>
        </div>
        <div className="topic-intent-options" role="group" aria-label={`Browse ${topicName} by intent`} ref={intentGroup} {...intentHover.handlers}>
          {intentHover.highlight}
          {intentOrder.map((item) => (
            <Button
              key={item}
              variant="outline"
              data-fluid-item=""
              aria-pressed={intent === item}
              onClick={() => setIntent(item)}
            >
              <b>{intentMeta[item].label}</b>
              <span>{intentMeta[item].description}</span>
            </Button>
          ))}
        </div>
      </div>

      {spotlight && spotlightGuidance && (
        <div className="topic-recommendation" aria-live="polite">
          <span>Recommended start</span>
          <a href={`/${spotlight.slug}/`} aria-haspopup="dialog" onClick={(event) => openInspector(spotlight.slug, event)}>{spotlight.title}</a>
          <p>{spotlightGuidance.useFor}</p>
        </div>
      )}

      <div className="topic-archive-toolbar">
        <h2>Evidence wall <span aria-live="polite">{visibleSaves.length}</span></h2>
        {showFilters && (
          <LayoutGroup id={filterLayout}>
            <div className="topic-kind-filters" role="radiogroup" aria-label="Filter evidence by kind"
              ref={filterGroup} {...filterHover.handlers}>
              {filterHover.highlight}
              {kindOptions.map((option) => (
                <label key={option.id} className={buttonVariants({ variant: 'ghost', size: 'sm' })} data-fluid-item="">
                  <input type="radio" className="sr-only" name={filterLayout} value={option.id}
                    checked={kind === option.id} onChange={() => setKind(option.id)} />
                  {kind === option.id && (
                    <motion.span aria-hidden="true" className="topic-kind-selection"
                      layoutId={reducedMotion ? undefined : 'selection'} initial={false} transition={spring.fast} />
                  )}
                  <span className="fluid-weight-label">
                    <span aria-hidden="true">{option.label}</span>
                    <span>{option.label}</span>
                  </span>
                  <Badge size="compact" variant="ghost">{option.count}</Badge>
                </label>
              ))}
            </div>
          </LayoutGroup>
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
              href={`/${save.slug}/`}
              aria-haspopup="dialog"
              onClick={(event) => openInspector(save.slug, event)}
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
                <a href={`/${learning.sourceSlug}/`}>from {learning.sourceTitle} →</a>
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

      {inspector && inspected && (
        <ArchiveInspector
          save={inspected}
          paletteTokens={paletteTokens}
          lessons={learnings}
          open={inspector.open}
          close={() => setInspector((current) => current && { ...current, open: false })}
          step={visibleSaves.length > 1 ? step : undefined}
          triggerRef={triggerRef}
        />
      )}
    </section>
  );
}
