import { useState, type CSSProperties, type FormEvent, type SyntheticEvent } from 'react';
import { FluidProvider } from '@/lib/fluid-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { CodeBlock } from '@/components/ui/code-block';
import { LINEAR_TOKENS } from '../../data/saves';

type Role = 'bg' | 'surface' | 'muted' | 'secondary' | 'primary';

const [bg, surface, muted, secondary, primary] = LINEAR_TOKENS.map(([, hex]) => hex);
const ROLES: { id: Role; name: string; hex: string }[] = [
  { id: 'bg', name: 'bg', hex: bg },
  { id: 'surface', name: 'surface / border', hex: surface },
  { id: 'muted', name: 'text muted', hex: muted },
  { id: 'secondary', name: 'text secondary', hex: secondary },
  { id: 'primary', name: 'text primary', hex: primary },
];
const ROLE = Object.fromEntries(ROLES.map((r) => [r.id, r])) as Record<Role, (typeof ROLES)[number]>;

// This string both styles the demo and fills the code block, so the code shown is the code that runs.
const TOKENS_CSS = `/* Five grays, written onto the tokens Fluid components already read. */
.linear-dark {
  --linear-bg: ${bg};
  --linear-surface: ${surface};
  --linear-muted: ${muted};
  --linear-secondary: ${secondary};
  --linear-primary: ${primary};

  --background: var(--linear-bg);           /* fill, primary button label */
  --foreground: var(--linear-primary);      /* titles, input text, primary button fill */
  --muted-foreground: var(--linear-secondary); /* descriptions, comments */
  --border: var(--linear-surface);          /* card, input, tertiary button outline */
  --input: var(--linear-surface);
  --hover: var(--linear-surface);           /* hover fill */
  --active: var(--linear-surface);          /* pressed fill */
  --focus-ring: var(--linear-primary);

  /* If your Tailwind @theme is not inline, repeat its color tokens here. */
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-muted-foreground: var(--muted-foreground);
  --color-border: var(--border);
  --color-input: var(--input);

  color-scheme: dark;
  background: var(--background);
  color: var(--foreground);
}

/* Fluid has two text roles. The dimmest gray (2.8:1) gets no reading job. */
.linear-dark .linear-decor,
.linear-dark ::placeholder {
  color: var(--linear-muted);
}`;

const USAGE_TSX = `<div className="linear-dark">
  <Card className="border border-border">
    <CardHeader>
      <span className="linear-decor">LIN-142 · In progress</span>
      <CardTitle>Ship the dark theme in gray steps</CardTitle>
      <CardDescription>Five values, one job each…</CardDescription>
    </CardHeader>
    <CardContent>
      <p className="text-muted-foreground">A comment in the secondary gray…</p>
      <Input placeholder="Leave a comment…" />
      <Button type="submit">Comment</Button>
      <Button type="button" variant="tertiary" aria-pressed={subscribed}>Subscribe</Button>
    </CardContent>
  </Card>
</div>`;

const lum = (h: string) => {
  const c = [1, 3, 5]
    .map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contrast = (a: string, b: string) => {
  const x = lum(a), y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

// Uses read "role:job, role:job": the roles a part uses and the job each does there.
const parseUses = (uses: string) =>
  uses.split(', ').map((u) => {
    const [role, job] = u.split(':') as [Role, string];
    return { role, job };
  });

// Which roles each part uses, given the role body text is on.
const PARTS = (body: Role): Record<string, string> => ({
  Frame: 'bg:fill',
  Card: 'surface:outline',
  'Issue ID': 'muted:text',
  Title: 'primary:text',
  Description: `${body}:text`,
  Comment: `surface:fill, primary:author, muted:time, ${body}:text`,
  'Comment field': 'surface:outline and hover, primary:typed text, muted:placeholder',
  'Comment button': 'primary:fill, bg:label',
  'Subscribe button': 'surface:outline and hover, primary:label',
});

interface Comment {
  id: number;
  author: string;
  when: string;
  text: string;
}

export default function LinearDarkDemo() {
  const [pinned, setPinned] = useState<Role | null>(null);
  const [pointed, setPointed] = useState<{ name: string; kind: string } | null>(null);
  const [mutedBody, setMutedBody] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [draft, setDraft] = useState('');
  const [comments, setComments] = useState<Comment[]>([
    { id: 0, author: 'Ana', when: '2h ago', text: 'Hierarchy comes from brightness alone. No accent, no gradients.' },
  ]);

  // The switch moves body text onto the muted gray, so the role labels follow it.
  const body: Role = mutedBody ? 'muted' : 'secondary';
  const parts = PARTS(body);
  const pointedUses = pointed ? parseUses(parts[pointed.kind]) : [];
  // Chips light for the pointed part's roles, or the pinned gray.
  const lit = new Set<Role>(pointed ? pointedUses.map((u) => u.role) : pinned ? [pinned] : []);
  // Outlines: only the pointed part, else every part that uses the pinned gray.
  const hit = (name: string, kind: string) =>
    pointed ? pointed.name === name : !!pinned && parseUses(parts[kind]).some((u) => u.role === pinned);
  // Fluid components spread unknown props onto their root element, so a part's
  // highlight rides on the same element that renders it.
  const tag = (kind: string, name = kind) => ({
    'data-part': name,
    'data-kind': kind,
    'data-hit': hit(name, kind) || undefined,
  });

  const point = (e: SyntheticEvent) => {
    const el = (e.target as Element).closest<HTMLElement>('[data-part]');
    setPointed(el ? { name: el.dataset.part!, kind: el.dataset.kind! } : null);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return setDraft('');
    setComments((c) => [...c, { id: c.length, author: 'You', when: 'just now', text }]);
    setDraft('');
  };

  const bodyHex = ROLE[body].hex;
  const grade = (r: number) => `${r.toFixed(1)}:1 ${r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : 'fails AA'}`;
  const partsUsing = (role: Role) =>
    Object.entries(parts).filter(([, uses]) => parseUses(uses).some((u) => u.role === role)).map(([n]) => n);

  return (
    <FluidProvider>
      <style>{TOKENS_CSS}</style>
      <div className="ld">
        <div className="ld-roles" role="group" aria-label="Highlight where a gray is used">
          {ROLES.map((r) => (
            <Button
              key={r.id}
              variant="tertiary"
              size="compact"
              aria-pressed={pinned === r.id}
              active={pinned === r.id || lit.has(r.id)}
              onClick={() => setPinned((p) => (p === r.id ? null : r.id))}
            >
              <span className="ld-sw" style={{ background: r.hex }} aria-hidden="true" />
              {r.name}
            </Button>
          ))}
        </div>

        <div
          className="linear-dark ld-frame"
          style={mutedBody ? ({ '--muted-foreground': 'var(--linear-muted)' } as CSSProperties) : undefined}
          onPointerOver={point}
          onPointerLeave={(e) => {
            // A tap ends with pointerleave; keep its readout until the next tap.
            if (e.pointerType === 'mouse') setPointed(null);
          }}
          onFocus={point}
          onBlur={() => setPointed(null)}
          {...tag('Frame')}
        >
          <Card className="ld-card border border-border" {...tag('Card')}>
            <CardHeader>
              <span className="linear-decor mono ld-meta" {...tag('Issue ID')}>LIN-142 · In progress</span>
              <CardTitle {...tag('Title')}>Ship the dark theme in gray steps</CardTitle>
              <CardDescription {...tag('Description')}>
                Five values, one job each. The white button is the brightest thing on the surface, so it needs no accent color.
              </CardDescription>
            </CardHeader>
            <CardContent className="ld-body">
              <ul className="ld-comments">
                {comments.map((c) => (
                  <li key={c.id} className="ld-comment" {...tag('Comment', `Comment by ${c.author}`)}>
                    <span className="ld-comment-head">
                      <b>{c.author}</b>
                      <span className="linear-decor">{c.when}</span>
                    </span>
                    <span className="text-muted-foreground">{c.text}</span>
                  </li>
                ))}
              </ul>
              <form className="ld-form" onSubmit={submit}>
                <Input
                  aria-label="Comment"
                  placeholder="Leave a comment…"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  {...tag('Comment field')}
                />
                <div className="ld-actions">
                  <Button type="submit" {...tag('Comment button')}>
                    Comment
                  </Button>
                  <Button
                    type="button"
                    variant="tertiary"
                    aria-pressed={subscribed}
                    onClick={() => setSubscribed((s) => !s)}
                    {...tag('Subscribe button')}
                  >
                    {subscribed ? 'Subscribed' : 'Subscribe'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        <p className="ld-readout mono" aria-live="polite">
          {pointed ? (
            <>
              <b>{pointed.name}</b>{' '}
              {pointedUses.map((u, i) => (
                <span key={`${u.role}:${u.job}`}>
                  {i ? ' · ' : ''}
                  {u.job} = {ROLE[u.role].name} {ROLE[u.role].hex}
                </span>
              ))}
            </>
          ) : pinned ? (
            <>
              <b>{ROLE[pinned].name} {ROLE[pinned].hex}</b> is used by {partsUsing(pinned).join(', ')}.
            </>
          ) : (
            'Point at a part, or pick a gray above, to see which role it uses.'
          )}
        </p>

        <div className="ld-switch">
          <Switch
            className="ld-switch-row"
            label="Body text in text muted"
            checked={mutedBody}
            onToggle={() => setMutedBody((m) => !m)}
          />
          <span className="mono ld-ratio">
            {bodyHex} on bg {grade(contrast(bodyHex, bg))} · on surface {grade(contrast(bodyHex, surface))}
          </span>
        </div>

        <p className="ld-note">Comment and Subscribe only change this demo. Nothing is sent or saved.</p>

        <CodeBlock code={TOKENS_CSS} language="css" title="linear-dark.css" />
        <CodeBlock code={USAGE_TSX} language="tsx" title="Usage with Fluid components" />
      </div>
    </FluidProvider>
  );
}
