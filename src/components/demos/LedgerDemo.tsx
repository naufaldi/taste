import { useState } from 'react';
import { FluidProvider } from '@/lib/fluid-provider';
import { Button } from '@/components/ui/button';

const ROWS: [string, string, string, string, boolean][] = [
  ['s', '#4a154b', 'Posted in #launch', 'New pricing is live', true],
  ['h', '#ff7a59', 'Updated 212 deals', 'Renewals in Q4 · $39 → $34 per seat', false],
  ['n', '#111', 'Updated page Pricing FAQ', '3 answers rewritten', false],
  ['$', '#635bff', 'Created coupon LAUNCH20', '20% off the first year', false],
  ['$', '#635bff', 'Changed price', 'Pro plan $39 → $34', false],
];

const DEPS: Record<number, number[]> = { 4: [0, 1, 2, 3], 3: [0], 2: [], 1: [], 0: [] };
const iconInk = (color: string) => (color.toLowerCase() === '#ff7a59' ? '#08090a' : '#fff');

export default function LedgerDemo() {
  const [undone, setUndone] = useState(() => new Set<number>());
  const [hover, setHover] = useState<number | null>(null);
  const [slow, setSlow] = useState(1);

  const toggle = (n: number) =>
    setUndone((u) => {
      const next = new Set(u);
      if (next.has(n)) next.delete(n);
      else next.add(n);
      return next;
    });

  return (
    <FluidProvider>
    <div className="ledwrap">
      <div className="led" style={{ ['--slow' as string]: slow }}>
        <div className="lh">
          <span>
            Ledger <span className="mute" style={{ fontWeight: 400 }}>Launch agent</span>
          </span>
          <span className="mono mute">5 changes</span>
        </div>
        {ROWS.map(([i, c, t, s, irr], n) => {
          const hi = hover !== null && (DEPS[hover] ?? []).includes(n);
          return (
            <div
              key={t}
              className={`lrow${hi ? (irr ? ' irr' : ' dep') : ''}${undone.has(n) ? ' undone' : ''}`}
            >
              <div className="ic" style={{ background: c, color: iconInk(c) }} aria-hidden="true">{i}</div>
              <div>
                <b style={{ fontWeight: 500 }}>{t}</b>
                <span className="tagx">can’t undo</span>
                <small>{s}</small>
              </div>
              <button
                className="ub"
                type="button"
                onClick={() => { if (!irr) toggle(n); }}
                title={irr ? 'Can’t be taken back' : undefined}
                onMouseEnter={() => setHover(n)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(n)}
                onBlur={() => setHover(null)}
              >
                {undone.has(n) ? '↷ Redo' : '↶ Undo'}
              </button>
            </div>
          );
        })}
      </div>
      <div className="legend">
        <span>
          <i style={{ background: 'oklch(0.65 0.13 85)' }} />
          builds on it
        </span>
        <span>
          <i style={{ background: 'oklch(0.55 0.17 30)' }} />
          can’t be taken back
        </span>
      </div>
      <div className="speedrow" role="group" aria-label="Playback speed">
        <span className="mono mute">speed</span>
        {[1, 4].map((v) => (
          <Button key={v} size="compact" variant={slow === v ? 'primary' : 'tertiary'} aria-pressed={slow === v} onClick={() => setSlow(v)}>
            {v === 1 ? '1×' : '0.25×'}
          </Button>
        ))}
      </div>
    </div>
    </FluidProvider>
  );
}
