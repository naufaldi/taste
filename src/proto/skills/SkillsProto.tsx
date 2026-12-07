import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FluidProvider } from '@/lib/fluid-provider';
import * as Notebook from './Notebook';
import * as Sheet from './Sheet';
import * as ByJob from './ByJob';
import { SKILL } from './data';

// Throwaway harness for the Skills section prototype. Picker per emil-prototype PICKER.md, as in /proto/why-great/.
const VARIANTS = [
  { name: 'Notebook', mod: Notebook },
  { name: 'Command sheet', mod: Sheet },
  { name: 'By job', mod: ByJob },
];

export default function SkillsProto({ slug }: { slug?: string }) {
  const [current, setCurrent] = useState(() => {
    const v = parseInt(new URLSearchParams(location.search).get('v') ?? '', 10);
    return v >= 1 && v <= VARIANTS.length ? v - 1 : 0;
  });
  const [ready, setReady] = useState(false);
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
      // Tabs and cards own the arrow keys while focus is inside a variant.
      if (stageRef.current?.contains(t) && e.key.startsWith('Arrow')) return;
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= VARIANTS.length) setCurrent(n - 1);
      else if (e.key === 'ArrowRight') setCurrent((c) => (c + 1) % VARIANTS.length);
      else if (e.key === 'ArrowLeft') setCurrent((c) => (c - 1 + VARIANTS.length) % VARIANTS.length);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(id);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const to = (s?: string) => `/proto/skills/${s ? `${s}/` : ''}?v=${current + 1}`;
  const { mod } = VARIANTS[current];
  const skill = slug ? SKILL[slug] : undefined;

  return (
    <FluidProvider>
      <div ref={stageRef} key={current} className="sk-stage" data-variant={VARIANTS[current].name}>
        {skill ? <mod.SkillPage skill={skill} to={to} /> : <mod.IndexPage to={to} />}
      </div>
      <nav className="proto-picker" data-position="top" data-ready={ready ? '' : undefined} aria-label="Prototype variants">
        <span ref={highlightRef} className="proto-picker-highlight" aria-hidden="true" />
        {VARIANTS.map(({ name }, i) => (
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

