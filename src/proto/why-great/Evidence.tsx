import { useLayoutEffect, useRef, useState } from 'react';
import { Card, CardContent, CardDescription, CardGroup, CardHeader, CardTitle } from '@/components/ui/card';
import { Banner, BannerDescription, BannerTitle } from '@/components/ui/banner';
import { HEX, POINTS, TOKENS, ratio } from './shared';

// Direction 1 · static reading: every claim carries its own proof; the warning is a Banner, not a third card.
export default function Evidence() {
  const ref = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(true);
  useLayoutEffect(() => {
    const ro = new ResizeObserver(([e]) => setWide(e.contentRect.width >= 480));
    if (ref.current) ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={ref} className="wg-evidence">
      <CardGroup columns={wide ? 2 : 1} separated border="outlined">
        <Card>
          <CardHeader>
            <CardTitle>{POINTS[0].title}</CardTitle>
            <CardDescription>{POINTS[0].body}</CardDescription>
          </CardHeader>
          <CardContent>
            <ol className="wg-ramp" aria-label="The five grays, darkest to lightest">
              {TOKENS.map((t) => (
                <li key={t.role}>
                  <span className="wg-ramp-swatch" style={{ background: t.hex }} />
                  <span className="wg-ramp-role">{t.role}</span>
                  <span className="wg-ramp-hex">{t.hex}</span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{POINTS[1].title}</CardTitle>
            <CardDescription>{POINTS[1].body}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="wg-cta-proof" role="group" aria-label="Sign up and Log in on the Linear background">
              <span className="wg-cta">Sign up</span>
              <span className="wg-ghost">Log in</span>
              <span className="wg-proof-note">{HEX.primary} · {ratio(HEX.primary)}, the top of the ramp</span>
            </div>
          </CardContent>
        </Card>
      </CardGroup>
      <Banner status="warning" contrast="low" role="note" className="wg-evidence-warn">
        <BannerTitle>{POINTS[2].title}</BannerTitle>
        <BannerDescription>{POINTS[2].body}</BannerDescription>
        <div className="wg-contrast-pair col-start-2 row-start-3">
          <p style={{ color: HEX.muted }}>
            Body text in muted <span className="wg-ratio">{ratio(HEX.muted)}</span>
          </p>
          <p style={{ color: HEX.secondary }}>
            Body text in secondary <span className="wg-ratio">{ratio(HEX.secondary)}</span>
          </p>
        </div>
      </Banner>
    </div>
  );
}
