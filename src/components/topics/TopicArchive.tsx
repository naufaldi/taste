import { useEffect, useId, useMemo, useRef, useState, type MouseEvent } from 'react';
import { FluidProvider } from '@/lib/fluid-provider';
import { Card, CardDescription, CardGroup, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsItem, TabsPanel } from '@/components/ui/tabs';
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
  const filterId = useId();
  const intentGroupRef = useRef<HTMLDivElement>(null);

  // Fluid's Card only sets aria-pressed on the selected card. Mark the others
  // as not pressed so the picker reads as one set of toggles.
  useEffect(() => {
    for (const toggle of intentGroupRef.current?.querySelectorAll('[data-slot="card"] > button') ?? []) {
      if (!toggle.hasAttribute('aria-pressed')) toggle.setAttribute('aria-pressed', 'false');
    }
  }, [intent]);

  const orderedSaves = useMemo(() => sortSavesForIntent(saves, intent), [saves, intent]);
  const visibleSaves = useMemo(() => filterSavesByKind(orderedSaves, kind), [orderedSaves, kind]);
  const kindOptions = useMemo(() => kindOptionsFor(saves), [saves]);
  const showFilters = kindOptions.length > 2;
  const kindIndex = Math.max(0, kindOptions.findIndex((option) => option.id === kind));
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

  const wall = (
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
  );

  return (
    <FluidProvider>
    <section className="topic-archive" aria-labelledby="topic-archive-heading">
      <div className="topic-intent">
        <div className="topic-intent-copy">
          <h2 id="topic-archive-heading">What are you trying to do?</h2>
        </div>
        <CardGroup ref={intentGroupRef} columns={2} separated border="outlined" className="topic-intent-options" role="group" aria-label={`Browse ${topicName} by intent`}>
          {intentOrder.map((item) => (
            <Card key={item} selected={intent === item} onClick={() => setIntent(item)} label={intentMeta[item].label}>
              <CardHeader>
                <CardTitle>{intentMeta[item].label}</CardTitle>
                <CardDescription>{intentMeta[item].description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </CardGroup>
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
          <Tabs className="topic-kind-filters" aria-label="Filter evidence by kind" idPrefix={filterId}
            selectedIndex={kindIndex} onSelect={(index) => setKind(kindOptions[index].id)}>
            {kindOptions.map((option, index) => (
              <TabsItem key={option.id} index={index} label={`${option.label} ${option.count}`} />
            ))}
          </Tabs>
        )}
      </div>

      {showFilters ? (
        <TabsPanel index={kindIndex} selectedIndex={kindIndex} idPrefix={filterId}>{wall}</TabsPanel>
      ) : wall}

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
    </FluidProvider>
  );
}
