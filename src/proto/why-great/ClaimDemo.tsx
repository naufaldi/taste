import { useState } from 'react';
import { Layers, ScanEye, TriangleAlert } from 'lucide-react';
import { Tabs, TabsItem, TabsPanel } from '@/components/ui/tabs';
import { HEX, POINTS, ratio } from './shared';

// The sample's inner panel color; the readout measures the lines where they actually sit.
const SURFACE = '#0b0c0d';

const TABS = [
  { label: 'One job', icon: Layers },
  { label: 'No accent', icon: ScanEye },
  { label: 'Watch out', icon: TriangleAlert },
];

const Tag = ({ role }: { role: keyof typeof HEX }) => (
  <span className="wg-tag" aria-hidden="true">
    {role} <span>{HEX[role]}</span>
  </span>
);

// Direction 2 · one claim at a time: the tab you pick re-renders one live sample to demonstrate it.
export default function ClaimDemo() {
  const [tab, setTab] = useState(0);
  const point = POINTS[tab];
  const mode = ['roles', 'squint', 'contrast'][tab];

  return (
    <div className="wg-claim">
      <Tabs selectedIndex={tab} onSelect={setTab} idPrefix="wg-claim" aria-label="Why it’s great">
        {TABS.map((t, i) => (
          <TabsItem key={t.label} index={i} label={t.label} icon={t.icon} />
        ))}
      </Tabs>
      <TabsPanel index={tab} selectedIndex={tab} idPrefix="wg-claim" className="wg-claim-panel">
        <div className={`wg-claim-copy${tab === 2 ? ' is-warn' : ''}`}>
          <h3>
            {tab === 2 && <TriangleAlert className="wg-warn-icon" size={18} strokeWidth={2} aria-hidden="true" />}
            {point.title}
          </h3>
          <p>{point.body}</p>
          {tab === 1 && <p className="wg-claim-note">The sample is blurred like a squint. The first thing you still see is Sign up.</p>}
        </div>
        <div className="wg-sample" data-mode={mode}>
          <div className="wg-sample-blur">
            {mode === 'roles' && <Tag role="bg" />}
            <div className="wg-sample-h">
              The product development system{mode === 'roles' && <Tag role="primary" />}
            </div>
            <p className="wg-sample-sub">
              Supporting text sits one step down.{mode === 'roles' && <Tag role="secondary" />}
            </p>
            <div className="wg-sample-actions">
              <span className="wg-cta">Sign up</span>
              <span className="wg-ghost">Log in</span>
            </div>
            <div className="wg-sample-surface">
              {mode === 'roles' && <Tag role="surface" />}
              <span className="wg-sample-label">
                Changelog{mode === 'roles' && <Tag role="muted" />}
              </span>
              {mode === 'contrast' ? (
                <>
                  <p style={{ color: HEX.muted }}>Body text set in muted is hard to read at length.</p>
                  <p style={{ color: HEX.secondary }}>Body text set in secondary reads comfortably.</p>
                </>
              ) : (
                <p style={{ color: HEX.secondary }}>Plan, build and ship in one place.</p>
              )}
            </div>
          </div>
        </div>
        {mode === 'contrast' && (
          <dl className="wg-readout">
            <div className="is-fail">
              <dt>
                <TriangleAlert className="wg-warn-icon" size={14} strokeWidth={2} aria-hidden="true" />
                muted {HEX.muted}
              </dt>
              <dd>{ratio(HEX.muted, SURFACE)}, under the 4.5:1 body text needs</dd>
            </div>
            <div>
              <dt>secondary {HEX.secondary}</dt>
              <dd>{ratio(HEX.secondary, SURFACE)}, passes</dd>
            </div>
          </dl>
        )}
      </TabsPanel>
    </div>
  );
}
