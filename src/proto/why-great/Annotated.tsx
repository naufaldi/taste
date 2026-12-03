import { useState } from 'react';
import { TriangleAlert } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { HEX, POINTS, TOKENS, ratio } from './shared';

// Direction 3 · spatial: all three claims are pinned on one specimen at once; the accordion holds the detail.
export default function Annotated() {
  const [open, setOpen] = useState('p0');
  const active = open ? Number(open.slice(1)) : -1;

  const pin = (n: number, className = '') => (
    <button
      type="button"
      className={`wg-pin${className ? ' ' + className : ''}${n === 2 ? ' is-warn' : ''}`}
      data-on={active === n ? '' : undefined}
      aria-label={`${n + 1}: ${POINTS[n].title}`}
      aria-controls={`wg-acc-${n}`}
      aria-expanded={active === n}
      onClick={() => setOpen(active === n ? '' : `p${n}`)}
    >
      {n === 2 ? <TriangleAlert size={13} strokeWidth={2.25} aria-hidden="true" /> : n + 1}
    </button>
  );

  return (
    <div className="wg-annotated-wrap"><div className="wg-annotated">
      <figure className="wg-specimen" data-active={active}>
        {pin(0, 'wg-pin-corner')}
        <div className="wg-sample-h">The product development system</div>
        <p className="wg-sample-sub">Supporting text sits one step down.</p>
        <div className="wg-sample-actions">
          <span className="wg-cta wg-target" data-target="1">Sign up</span>
          <span className="wg-ghost">Log in</span>
          {pin(1)}
        </div>
        <div className="wg-sample-surface">
          <span className="wg-sample-label">
            <span className="wg-target" data-target="2">Changelog</span>
            {pin(2)}
          </span>
          <p style={{ color: HEX.secondary }}>Plan, build and ship in one place.</p>
        </div>
        <figcaption className="sr-only">Linear dark sample with three numbered callouts</figcaption>
      </figure>
      <Accordion type="single" collapsible value={open} onValueChange={(v: string) => setOpen(v)} className="wg-acc">
        {POINTS.map((p, i) => (
          <AccordionItem key={p.title} value={`p${i}`} highlight="trigger" id={`wg-acc-${i}`} className={i === 2 ? 'is-warn' : undefined}>
            <AccordionTrigger>
              <span className="wg-acc-label">
                <span className="wg-acc-n" aria-hidden="true">
                  {i === 2 ? <TriangleAlert size={13} strokeWidth={2.25} /> : i + 1}
                </span>
                {p.title}
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <div className="wg-acc-body">
                <p>{p.body}</p>
                {i === 0 && (
                  <ul className="wg-chips">
                    {TOKENS.map((t) => (
                      <li key={t.role}>
                        <span style={{ background: t.hex }} aria-hidden="true" />
                        {t.role}
                      </li>
                    ))}
                  </ul>
                )}
                {i === 1 && <p className="wg-acc-fact">{HEX.primary} on {HEX.bg} · {ratio(HEX.primary)}</p>}
                {i === 2 && (
                  <p className="wg-acc-fact is-warn">
                    {HEX.muted} on {HEX.bg} · {ratio(HEX.muted)}, body text needs 4.5:1
                  </p>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div></div>
  );
}
