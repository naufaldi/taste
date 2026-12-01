export type SaveType = 'component' | 'blog' | 'website' | 'color' | 'source';

export type Demo = 'ledger' | 'animtips' | 'darkdemo' | 'palette' | 'flowchart';

export interface Section {
  key: string;
  title: string;
  html?: string;
  demo?: Demo;
  demoFirst?: boolean;
}

export interface Save {
  slug: string;
  type: SaveType;
  sub: string;
  title: string;
  source?: string;
  thumb?: string;
  palette?: boolean;
  why: string;
  topics: string[];
  sections: Section[];
}

const sec = (key: string, title: string, html: string): Section => ({ key, title, html });

export const TOPICS: Record<string, [string, string]> = {
  motion: ['Motion', 'How things move: easing, duration, entering and leaving.'],
  micro: ['Micro-interactions', 'Small responses to a press, hover or change.'],
  color: ['Color', 'Palettes, roles, and how much of each color.'],
  type: ['Typography', 'Typefaces, sizes, and hierarchy.'],
  layout: ['Layout', 'Structure, grids, and what goes where.'],
  components: ['Components', 'Single UI pieces and how they behave.'],
  surfaces: ['Surfaces', 'Depth, shadows, borders, and layers.'],
};

export const TOPIC_ORDER = ['motion', 'micro', 'color', 'type', 'layout', 'components', 'surfaces'];

export const LEARNINGS: Record<string, [string, string, string][]> = {
  motion: [
    ['Enter and exit with ease-out', 'It starts fast, so the UI feels like it answered right away. Ease-in feels slow at the same duration.', 'blog/7-practical-animation-tips'],
    ['Keep UI motion under 300ms', 'Faster motion makes the whole app feel faster.', 'blog/7-practical-animation-tips'],
    ['Never appear from nothing', 'Start from about 95% size plus a fade, never scale(0).', 'blog/7-practical-animation-tips'],
    ['Motion should explain something', 'In Agent Ledger, hovering Undo lights up what depends on that change. It shows a consequence and isn’t there for decoration.', 'component/agent-ledger'],
    ['Write down why it feels right', 'If I can say why, I can repeat it, and so can an agent.', 'blog/agents-with-taste'],
  ],
};

const LTOK: [string, string, number][] = [
  ['bg', '#08090a', 90],
  ['surface / border', '#212324', 3],
  ['text muted', '#57595c', 2],
  ['text secondary', '#b2b4b4', 1.5],
  ['text primary', '#f7f8f8', 3.5],
];
export const LINEAR_TOKENS = LTOK;

const darkDemo = `<div class="box" style="background:#08090a;padding:34px;color:#f7f8f8"><div style="font:500 30px/1.1 var(--font-sans);letter-spacing:-.03em;max-width:420px">The product development system</div><p style="color:#b2b4b4;margin-top:10px">Supporting text sits one step down.</p><div style="display:flex;gap:10px;margin-top:20px"><span style="background:#f7f8f8;color:#08090a;padding:7px 14px;border-radius:99px;font-size:13px">Sign up</span><span style="border:1px solid #212324;color:#b2b4b4;padding:7px 14px;border-radius:99px;font-size:13px">Log in</span></div><div style="font-family:var(--font-mono);font-size:12px;margin-top:22px;border:1px solid #212324;background:#0b0c0d;border-radius:10px;padding:14px;color:#57595c">muted #57595c: fine for decoration, too dim for reading</div></div>`;

const great = (a: [string, string][]) => `<ul class="great">${a.map(([b, p]) => `<li><b>${b}</b><span>${p}</span></li>`).join('')}</ul>`;

const srcSections = (d: string, w: string): Section[] => [
  sec('what', 'What it’s for', `<p class="lead">${w === 'motion' ? 'Motion reference.' : w === 'type' ? 'Type reference.' : 'Layout and visual reference.'}</p>`),
  sec('when', 'When I use it', `<p class="todo">your note: what you open it for, and what you skip</p>`),
  sec('finds', 'Best finds', `<p class="todo">saves you found here show up here</p>`),
];

export const SAVES: Save[] = [
  {
    slug: 'component/agent-ledger',
    type: 'component',
    sub: 'Component · affectUI · React',
    title: 'Agent Ledger',
    source: 'https://www.affectui.com/components/agent-ledger',
    thumb: '/thumbs/t_ledger.jpg',
    why: 'Every agent change gets its own undo. Feels safe without being loud.',
    topics: ['components', 'micro', 'color'],
    sections: [
      {
        key: 'how', title: 'How it works', demo: 'ledger', demoFirst: false,
        html: `<p class="lead">A list of everything an agent changed. Each change has its own Undo. <b>Point at Undo</b> to see which later changes build on it, and which can’t be taken back.</p>`,
      },
      sec('color', 'Color', `
        <div class="swatches" style="margin-bottom:10px">${[['#fcfcfc', '66%'], ['#ffffff', '24%'], ['#eae9ea', '6%']].map(([h, s]) => `<div class="sw"><div style="background:${h}"></div><span class="mono">${h} · ${s}</span></div>`).join('')}${[['#4a154b', 'Slack'], ['#ff7a59', 'HubSpot'], ['#635bff', 'Stripe']].map(([h, s]) => `<div class="sw"><div style="background:${h}"></div><span class="mono">${s}</span></div>`).join('')}</div>
        ${great([
          ['The UI itself is gray', '96% of the component is three near-whites. Hierarchy comes from weight and gray text.'],
          ['Color comes only from app icons', 'Every color tells you which system was changed: Slack, HubSpot, Stripe. Color means “where”, not decoration.'],
          ['Warning colors only appear on hover', 'Amber (builds on it) and red (can’t undo) show up only when you point at Undo, so the list stays calm.'],
        ])}
        <p class="mono mute" style="margin-top:10px">Neutral shares measured from the screenshot. Warning colors are from my recreation.</p>`),
      {
        key: 'animation', title: 'Animation', demo: 'ledger',
        html: great([
          ['Hover → highlight dependents', '<span class="obs o">observed</span>Pointing at Undo reveals what builds on that change. Motion is used to explain, not to decorate.'],
          ['Fast, ease-out, background only', '<span class="obs g">my recreation</span>150ms ease-out on background and border. No movement, so the list never jumps.'],
          ['Undo = fade + strike, not removal', '<span class="obs g">my recreation</span>The row stays in place, so you can redo. Nothing shifts under your cursor.'],
        ]),
      },
      sec('why', 'Why it’s great', great([
        ['Safety without friction', 'No “are you sure?” dialogs. Undo is always there, one row at a time.'],
        ['Shows consequences before you act', 'Hovering answers “what else breaks?” before you click.'],
        ['Color carries meaning', 'Gray UI, brand colors for “where”, warning colors only when needed.'],
        ['Steal this', 'Preview the impact of a reversible action on hover, not after the click.'],
      ])),
    ],
  },
  {
    slug: 'blog/7-practical-animation-tips',
    type: 'blog',
    sub: 'Blog · Emil Kowalski · emilkowal.ski',
    title: '7 Practical Animation Tips',
    source: 'https://emilkowal.ski/ui/7-practical-animation-tips',
    thumb: '/thumbs/t_emil7.jpg',
    why: 'Turns “animation feel” into rules you can check.',
    topics: ['motion', 'micro'],
    sections: [
      sec('summary', 'Summary', `<img class="heroimg" src="/thumbs/t_emil7.jpg" alt="" width="640" height="360" decoding="async" /><p class="lead" style="margin-top:18px">Good animation isn’t magic you either get or don’t. Emil gives seven small, concrete tricks: press feedback, better starting scales, easing, origin, and speed. Each makes an interface feel like it’s <i>listening</i> to you. His point: no single detail is noticed, but together they add up.</p>`),
      {
        key: 'takeaways', title: 'Key takeaways', demo: 'animtips',
        html: `<ol class="take">${[
          ['Scale buttons on press', 'scale(.97) on :active makes the UI feel instantly responsive.'],
          ['Don’t animate from scale(0)', 'Start around .9+. Like a deflated balloon, things never fully vanish.'],
          ['Don’t delay subsequent tooltips', 'Delay the first one. Once one is open, the next opens instantly with no animation.'],
          ['Choose the right easing', 'Entering or exiting → ease-out. Same 300ms, but ease-in feels slower. Built-in curves are often too weak.'],
          ['Make animations origin-aware', 'Popovers should scale from their trigger, not from the center (transform-origin).'],
          ['Keep animations fast', 'Faster motion makes the app feel faster, even when it isn’t.'],
          ['Use blur when nothing else works', 'A little blur hides an awkward transition.'],
        ].map(([b, p], i) => `<li><div><b>${b}</b><p>${p}</p></div></li>`).join('')}</ol><h4>Try 01 and 02</h4>`,
      },
      sec('skill', 'Skill', `<div class="skillnote">This blog also feeds my <b>motion skill</b>, so agents follow the same rules. It’s optional, and it builds on the takeaways.</div><pre class="codeblock">## Practical tips  (source: Emil Kowalski)
- Buttons: scale(.97) on :active
- Enter from scale(.9+), never scale(0)
- Tooltips: delay first, instant after
- Enter/exit: ease-out, custom curve
- Popovers: transform-origin = trigger
- Keep UI motion fast</pre>`),
    ],
  },
  {
    slug: 'color/linear-dark',
    type: 'color',
    sub: 'Color · from linear.app',
    title: 'Dark mode in gray steps',
    palette: true,
    why: 'Five values do all the work. No accent needed.',
    topics: ['color', 'surfaces'],
    sections: [
      { key: 'palette', title: 'Palette', demo: 'palette', html: `<p class="mono mute" style="margin-top:8px">Share is measured from the screenshot. Contrast is computed against the background (WCAG).</p>` },
      { key: 'inuse', title: 'In use', html: darkDemo },
      sec('why', 'Why it’s great', great([
        ['Each gray has one job', 'bg, surface, muted, secondary, primary. Nothing is ambiguous.'],
        ['No accent color needed', 'The white CTA is the brightest thing on the page, and that’s enough.'],
        ['Watch out', 'The muted gray is only 2.8:1. Fine for borders and labels, too dim for body text.'],
      ])),
    ],
  },
  {
    slug: 'website/linear',
    type: 'website',
    sub: 'Website · linear.app',
    title: 'Linear homepage',
    source: 'https://linear.app',
    thumb: '/thumbs/t_linear.jpg',
    why: 'Near-black in steps, one huge headline, nothing extra.',
    topics: ['layout', 'type', 'color'],
    sections: [
      sec('overview', 'Overview', `<img class="heroimg" src="/thumbs/t_linear.jpg" alt="" width="640" height="400" decoding="async" /><p class="lead" style="margin-top:18px">Confident because so little is on the page: one headline, one action, and a dark theme without gradients.</p>`),
      sec('layout', 'Layout', `<div class="xgrid"><div class="box xc"><div class="xh">Structure</div><ol class="mono"><li>Nav: logo left, links right, one solid CTA</li><li>Hero: 2-line headline + 1 line of support text</li><li>Product screenshot as the 2nd section</li></ol></div><div class="box xc"><div class="xh">Grid</div><p class="todo">your note: container width, columns, section spacing</p></div></div>`),
      { key: 'color', title: 'Color', html: darkDemo + `<p style="margin-top:12px"><a class="ul hitlink" href="/color/linear-dark">Full palette breakdown →</a></p>` },
      sec('type', 'Type', `<div class="box" style="padding:24px"><div style="font:400 40px/1.05 var(--font-serif);letter-spacing:-.015em">Large, tight headline</div><p class="mute" style="margin-top:10px">Support text, muted and much smaller.</p></div><p class="mono mute" style="margin-top:10px">Headline ~4× body · tight tracking · only 2 sizes above the fold</p>`),
      sec('why', 'Why it’s great', great([
        ['One thing to read, one thing to click', 'Nothing competes with the headline.'],
        ['Dark done with grays, not gradients', 'Brightness steps alone create the hierarchy.'],
        ['Steal this', 'Use one strong headline plus one CTA, and cut everything else above the fold.'],
      ])),
    ],
  },
  {
    slug: 'blog/agents-with-taste',
    type: 'blog',
    sub: 'Blog · Emil Kowalski · emilkowal.ski',
    title: 'Agents with Taste',
    source: 'https://emilkowal.ski/ui/agents-with-taste',
    thumb: '/thumbs/t_emiltaste.jpg',
    why: 'Taste means knowing what feels better, and being able to say why.',
    topics: ['motion'],
    sections: [
      sec('summary', 'Summary', `<img class="heroimg" src="/thumbs/t_emiltaste.jpg" alt="" width="640" height="360" decoding="async" /><p class="lead" style="margin-top:18px">With enough experience you know not only what feels better, but <i>why</i>. Almost every taste decision has a logical reason. Once you can put it into words, you can write it down as rules, one skill file per part of the interface, and agents can follow your taste.</p>`),
      sec('takeaways', 'Key takeaways', `<ol class="take">${[
        ['Taste = what + why', 'Building taste includes being able to explain it.'],
        ['No magic', 'Almost every “taste” call has a reason if you look closely.'],
        ['One skill per part of the interface', 'Motion, easing, duration… each gets its own rules.'],
        ['Make rules strict', 'A flowchart for easing, so the agent doesn’t guess.'],
        ['The creative part stays yours', 'Skills give leverage. They don’t replace judgment.'],
      ].map(([b, p]) => `<li><div><b>${b}</b><p>${p}</p></div></li>`).join('')}</ol>`),
      sec('skill', 'Skill', `<div class="skillnote">Example of a strict rule from the post, paraphrased:</div><pre class="codeblock">entering / exiting?      → ease-out
moving on screen?        → ease-in-out
hover change?            → ease
constant motion?         → linear
default                  → ease-out</pre>`),
    ],
  },
  { slug: 'source/60fps', type: 'source', sub: 'Source · 60fps.design', title: '60fps.design', source: 'https://60fps.design', thumb: '/thumbs/t_60fps.jpg', why: 'iOS UI animations, frame by frame.', topics: ['motion', 'micro'], sections: srcSections('60fps.design', 'motion') },
  { slug: 'source/inspora', type: 'source', sub: 'Source · inspora.design', title: 'Inspora', source: 'https://www.inspora.design/', thumb: '/thumbs/t_inspora.jpg', why: 'Websites, logos, app icons.', topics: ['layout'], sections: srcSections('inspora.design', 'layout') },
  { slug: 'source/fontinlogo', type: 'source', sub: 'Source · fontinlogo.com', title: 'Font in Logo', source: 'https://fontinlogo.com', thumb: '/thumbs/t_fontinlogo.jpg', why: 'What font is that logo?', topics: ['type'], sections: srcSections('fontinlogo.com', 'type') },
  { slug: 'source/motionsites', type: 'source', sub: 'Source · motionsites.ai', title: 'MotionSites', source: 'https://motionsites.ai', thumb: '/thumbs/t_motionsites.jpg', why: 'Website prompts and motion sections for AI tools.', topics: ['motion', 'layout'], sections: srcSections('motionsites.ai', 'motion') },
  { slug: 'source/recent', type: 'source', sub: 'Source · recent.design', title: 'Recent (formerly Godly)', source: 'https://recent.design', thumb: '/thumbs/t_recent.jpg', why: 'Web design gallery. godly.website redirects here.', topics: ['layout'], sections: srcSections('recent.design', 'layout') },
  { slug: 'source/landdding', type: 'source', sub: 'Source · landdding.com', title: 'Landdding', source: 'https://landdding.com', thumb: '/thumbs/t_landdding.jpg', why: 'New landing pages daily.', topics: ['layout'], sections: srcSections('landdding.com', 'layout') },
];
