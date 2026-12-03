import { useLayoutEffect, useRef, useState, useEffect } from 'react';
import { FluidProvider } from '@/lib/fluid-provider';
import Evidence from './Evidence';
import ClaimDemo from './ClaimDemo';
import Annotated from './Annotated';

const NAMES = ['Current', 'Evidence', 'Demo', 'Annotated'];

export default function WhyGreatProto({ baselineHtml }: { baselineHtml: string }) {
  const [current, setCurrent] = useState(() => {
    const v = parseInt(new URLSearchParams(location.search).get('v') ?? '', 10);
    return v >= 1 && v <= NAMES.length ? v - 1 : 0;
  });
  const [ready, setReady] = useState(false);
  const pickerRef = useRef<HTMLElement>(null);
  const highlightRef = useRef<HTMLSpanElement>(null);
  const itemsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const stageRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const move = () => {
      const el = itemsRef.current[current];
      const hl = highlightRef.current;
      if (!el || !hl) return;
      hl.style.width = `${el.offsetWidth}px`;
      hl.style.transform = `translateX(${el.offsetLeft}px)`;
    };
    move();
    addEventListener('resize', move);
    const url = new URL(location.href);
    url.searchParams.set('v', String(current + 1));
    history.replaceState(null, '', url);
    return () => removeEventListener('resize', move);
  }, [current]);

  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)));
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      // Tabs and Accordion own the arrow keys while focus is inside a variant.
      if (stageRef.current?.contains(t)) return;
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= NAMES.length) setCurrent(n - 1);
      else if (e.key === 'ArrowRight') setCurrent((c) => (c + 1) % NAMES.length);
      else if (e.key === 'ArrowLeft') setCurrent((c) => (c - 1 + NAMES.length) % NAMES.length);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(id);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <FluidProvider>
      <div ref={stageRef} className="wg-stage" key={current} data-variant={NAMES[current]}>
        {/* eslint-disable-next-line @eslint-react/dom-no-dangerously-set-innerhtml -- the section's own static HTML from saves.ts, which the real page renders with set:html */}
        {current === 0 && <div dangerouslySetInnerHTML={{ __html: baselineHtml }} />}
        {current === 1 && <Evidence />}
        {current === 2 && <ClaimDemo />}
        {current === 3 && <Annotated />}
      </div>
      <nav ref={pickerRef} className="proto-picker" data-position="top" data-ready={ready ? '' : undefined} aria-label="Prototype variants">
        <span ref={highlightRef} className="proto-picker-highlight" aria-hidden="true" />
        {NAMES.map((name, i) => (
          <button
            key={name}
            ref={(el) => {
              itemsRef.current[i] = el;
            }}
            type="button"
            className="proto-picker-item"
            data-active={i === current ? '' : undefined}
            aria-current={i === current ? 'true' : undefined}
            onClick={() => setCurrent(i)}
          >
            {name}
          </button>
        ))}
      </nav>
    </FluidProvider>
  );
}
