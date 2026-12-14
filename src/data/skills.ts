// The Skills section (/skills/). The first four packs came from
// https://www.threads.com/@faizintifada/post/DgkMouxktGG and each skill's own page.
// Craftwork came from https://craftwork.design/skill and its docs at https://craftwork.design/skill/docs.
// Remotion came from https://x.com/maxinspo/status/2132094639792423271 and the upstream skill catalog.
// Summaries, commands and prompts are the authors' words; optional fields appear only where the author publishes them.

export type PackId = 'aiforui' | 'ibelick' | 'jakub' | 'transitions' | 'craftwork' | 'remotion';

export interface Pack {
  id: PackId;
  name: string;
  author: string;
  site: string;
  repo?: string;
  install?: string;
  blurb: string;
}

export interface Skill {
  slug: string;
  pack: PackId;
  summary: string;
  source: string;
  install: string;
  /** Present only where the author publishes it. */
  title?: string;
  invoke?: string;
  installNote?: string;
  does?: string[];
  when?: string;
  prompts?: string[];
  commands?: { cmd: string; what: string }[];
  pairs?: string[];
}

export const PACKS: Pack[] = [
  {
    id: 'aiforui',
    name: 'AI for UI',
    author: 'Emil Kowalski',
    site: 'https://aiforui.dev/skills',
    repo: 'https://github.com/emilkowalski/skills',
    install: 'npx skills@latest add emilkowalski/skills',
    blurb: 'Free, open-source skills that teach agents to build better interfaces, from animation and gestures to mobile polish.',
  },
  {
    id: 'ibelick',
    name: 'ibelick skills',
    author: 'Julien Thibeaut',
    site: 'https://ibelick.com/skills',
    repo: 'https://github.com/ibelick/skills',
    install: 'npx skills add ibelick/skills',
    blurb: 'Making things with agents: taste extraction, canvases, product films and photos, and fast UI cleanup passes.',
  },
  {
    id: 'jakub',
    name: 'jakub.kr skills',
    author: 'Jakub Krehel',
    site: 'https://jakub.kr/skills',
    repo: 'https://github.com/jakubkrehel/skills',
    install: 'npx skills add jakubkrehel/skills',
    blurb: 'The /better-* collection for UI, motion, typography, color, accessibility, layout and writing, plus workflow skills.',
  },
  {
    id: 'transitions',
    name: 'Transitions.dev',
    author: 'Jakub Antalik',
    site: 'https://transitions.dev/skill.html',
    repo: 'https://github.com/Jakubantalik/transitions.dev',
    install: 'npx skills add Jakubantalik/transitions.dev',
    blurb: 'Teaches your coding agent product motion: every transition from the library, and the commands to apply and refine them.',
  },
  {
    id: 'craftwork',
    name: 'Craftwork Design',
    author: 'Craftwork',
    site: 'https://craftwork.design/skill',
    blurb: 'Real fonts, icons, components and references instead of defaults.',
  },
  {
    id: 'remotion',
    name: 'Remotion Agent Skills',
    author: 'Remotion',
    site: 'https://www.remotion.dev/docs/agents/skills',
    repo: 'https://github.com/remotion-dev/skills',
    install: 'npx skills add remotion-dev/skills',
    blurb: 'Remotion maintains a list of Agent Skills that define best practices for working in Remotion projects.',
  },
];

const emil = (slug: string, summary: string, extra: Partial<Skill> = {}): Skill => ({
  slug, pack: 'aiforui', summary,
  source: `https://aiforui.dev/skills/${slug}`,
  install: `npx skills@latest add emilkowalski/skills --skill ${slug}`,
  invoke: `/${slug}`,
  ...extra,
});
const ibelick = (slug: string, summary: string): Skill => ({
  slug, pack: 'ibelick', summary,
  source: `https://ibelick.com/skills/${slug}`,
  install: `npx skills add ibelick/skills --skill ${slug}`,
});
const jakub = (slug: string, summary: string, extra: Partial<Skill> = {}): Skill => ({
  slug, pack: 'jakub', summary,
  source: `https://github.com/jakubkrehel/skills/blob/main/skills/${slug}/SKILL.md`,
  install: `npx skills add jakubkrehel/skills --skill ${slug}`,
  invoke: `/${slug}`,
  ...extra,
});

export const SKILLS: Skill[] = [
  // ── AI for UI (aiforui.dev/skills) ──
  emil('animation-vocabulary', 'The exact word you need to describe what you want.'),
  emil('pick-ui-library', 'Your agent can choose a library from a curated list of options.'),
  emil('prototype', 'Builds a few genuinely different versions of the UI you describe and puts them behind a switcher, so you can try them all before you commit to one.', {
    title: 'Prototyping',
    does: [
      'Builds several different versions of one UI piece',
      'Renders one version at a time at full size, on its own route',
      'Adds a picker with instant switching, a number for each version, and a key to replay the animation if it has one',
      'Saves the selected version in the URL so you can share it. After you choose one, it implements it and removes the prototype',
    ],
    when: 'When you are in the exploration phase of your project or feature, and want to compare a few versions of the same UI in the actual app.',
    prompts: [
      '/prototype build me a new multi-step onboarding in three different ways',
      '/prototype try three different directions for the download button',
      '/prototype not sure if the share menu should be a modal or a popover',
    ],
    pairs: ['emil-design-eng', 'review-animations'],
  }),
  emil('ask-emil', 'Points you to the right skill for the job.'),
  emil('emil-design-eng', 'The main skill. If you don’t know which skill to use, use this one. It does a lot of things well, but is not as focused as the others.', {
    title: 'Design Engineering',
    does: [
      'Decides whether something should animate at all, based on how often people see it, and in what context',
      'Picks easing, duration, and springs, with custom curves like cubic-bezier(0.23, 1, 0.32, 1) over the built-in ones',
      'Builds components that feel responsive: press states, origin-aware popovers, and tooltips that skip the delay once one is open',
      'Reviews in a Before, After, Why table, so you can look at all the changes and understand the reasoning behind them',
    ],
    when: 'Use it whenever it’s hard to pick a specific skill for the task, when a task is pretty broad for example. The more specific skills like /animate or /animation-performance will be better at specific tasks.',
    prompts: [
      '/emil-design-eng the tooltips on our toolbar feel sluggish, can you fix them?',
      '/emil-design-eng make this button feel more responsive',
      '/emil-design-eng review this popover and tell me what you’d change',
    ],
    pairs: ['animate', 'review-animations', 'apple-design'],
  }),
  emil('animate', 'Builds animation for you, with the right ingredients.'),
  emil('choreograph', 'Coordinate several elements that move together.'),
  emil('apple-design', 'Fluid, physical motion, the way Apple would build it.'),
  emil('gestures', 'Drag, swipe, and sheets that feel like they are supposed to.'),
  emil('mobile-native', 'The small fixes that make a web app feel great on a phone.'),
  emil('animation-performance', 'Ensure your app is fast and animates at 60 frames per second.'),
  emil('break-ui', 'Tries to break your UI by using worst-case data: long names, unusual emails, one-letter names, huge counts, and empty lists. It creates a report and fixes each issue.', {
    title: 'Break UI',
    does: [
      'Maps every field in your UI so it knows how long the dynamic values can get',
      'Builds a worst-case dataset: long, short, missing, huge, empty, non-Latin, emojis',
      'Puts it behind a “Demo data / Worst case” toggle, so you can see the before and after',
      'Reports each broken UI element with its cause and fix, like min-width: 0 or Intl.PluralRules',
    ],
    when: 'This has many use cases, but I personally use it before I ship any feature. Literally any feature. Prevents unexpected surprises in production.',
    prompts: [
      '/break-ui try to break the member row in the team settings',
      '/break-ui stress test this table with the worst data you can think of',
      '/break-ui I built this settings page, can you help me test it?',
    ],
    pairs: ['mobile-native', 'review-animations'],
  }),
  emil('fix-layout-shift', 'Find and fix content that jumps while your app loads.'),
  emil('review-animations', 'A strict review that results in an approval or a block decision.'),
  emil('find-animation-opportunities', 'See where motion in your app makes sense, and where it doesn’t.'),
  emil('improve-animations', 'An audit of all your motion, with plans for subagents to execute.'),
  emil('remove-animations', 'Removes unnecessary animations to improve the experience.'),
  emil('animate-expo', 'Build better animations in Expo, built in collab with the Expo team.'),
  emil('ask-sonner', 'Setup, recipes, and fixes for my toast library.'),
  emil('learn-taste', 'Turns your corrections into rules the next agent follows.'),

  // ── ibelick (ibelick.com/skills) ──
  ibelick('extract-taste', 'Turn a website, image or video into a canvas of its taste: its palette, fonts, type scale, signature moment and key elements, rebuilt in real, editable code for an agent to read before building something new.'),
  ibelick('session-reels', 'Turn past coding-agent sessions into a swipeable feed of short visual reels, one per session, to replay, review, and export as MP4.'),
  ibelick('filming-software', 'Make a product film of software: a website or app filmed on a real screen through a real lens, as moving shots joined by hard cuts, rendered frame by frame to MP4.'),
  ibelick('photographing-software', 'Create photographic images of software: a website or app on a real-looking laptop, display, tablet, or phone, shot with depth of field, room light, and a legible finish.'),
  ibelick('device-frames', 'Create device-framed screenshots, product images, videos, or live UI mockups for phones, tablets, watches, laptops, monitors, and browsers.'),
  ibelick('create-canvas', 'Build a freeform canvas to explore, compare, and iterate on anything.'),
  ibelick('component-canvas', 'Build a full-screen, interactive canvas to explore existing UI components and their variants with pan and zoom.'),
  ibelick('create-design-md', 'Create or update a DESIGN.md from an existing product repository or public website, with evidence-based design tokens and guidance.'),
  ibelick('improve-ui', 'Audit an existing product surface against its own design evidence, identify verified UI problems, and write self-contained implementation plans for another agent without modifying product source.'),
  ibelick('ui-skills-root', 'Route UI help by topic, stack, and intent to the smallest useful set of UI skills.'),
  ibelick('baseline-ui', 'Quickly deslop UI code by fixing spacing, hierarchy, typography, and small layout issues. Use when the interface needs a fast cleanup or polish pass.'),
  ibelick('fixing-accessibility', 'Audit and fix HTML accessibility issues including ARIA labels, keyboard navigation, focus management, color contrast, and form errors.'),
  ibelick('fixing-metadata', 'Audit and fix page metadata including titles, meta descriptions, Open Graph, Twitter cards, canonical URLs, and JSON-LD structured data.'),
  ibelick('fixing-motion-performance', 'Audit and fix animation performance issues including layout thrashing, compositor properties, scroll-linked motion, and blur effects.'),

  // ── jakub.kr (jakub.kr/skills, github.com/jakubkrehel/skills) ──
  jakub('better-interface', 'Reviews a screen, flow or whole interface across accessibility, layout, writing, typography, color, UI polish and motion, and returns one ranked report.', {
    does: [
      'Resolves the scope first: the screen, flow or feature, including its empty, loading, error and narrow-width states',
      'Routes the interface to each /better-* skill in order: accessibility, layout, writing, typography, color, UI, motion',
      'Ranks every finding on one scale: HIGH blocks a task, MEDIUM harms comprehension, LOW is isolated polish',
      'Prefers the cheaper fix: delete, use the platform, reuse a token, correct the value, and only then add',
    ],
    when: 'When you want a full audit of one screen at once. A branch, pull request or uncommitted change goes to /interface-review instead. It is read-only unless you also ask it to implement the findings.',
    pairs: ['interface-review', 'better-accessibility', 'better-ui'],
  }),
  jakub('better-ui', 'Polishes surfaces and icons with exact values for border radius, optical alignment, shadows and icon states.'),
  jakub('better-motion', 'Decides what should animate and builds it, with exact values for duration, easing, scale and distance and recipes for enters, exits, icon swaps, shared layout animation and drag.'),
  jakub('better-typography', 'Sets and reviews how text renders, from the type scale and spacing to font features, wrapping, truncation and punctuation.'),
  jakub('better-colors', 'Builds and checks color systems by generating palettes, naming semantic tokens, converting between formats and measuring contrast.'),
  jakub('better-accessibility', 'Reviews and fixes keyboard and focus behavior, ARIA, accessible names, forms, screen-reader announcements, motion and zoom against WCAG 2.2.'),
  jakub('better-layout', 'Sets grouping, alignment, reading order, responsive structure and room for translated text, so a layout holds up when it is resized, translated or mirrored.'),
  jakub('better-writing', 'Writes and reviews interface copy, from labels and errors to empty states and confirmations, so it matches the product’s voice and tells people what to do next.'),
  jakub('interface-review', 'Reviews a branch, pull request or uncommitted change for the interface problems it introduced or regressed, across accessibility, layout, writing, typography, color, UI and motion.'),
  jakub('explain-interface', 'Explains how a website, a visual effect or an animation was built, from a live URL or a screenshot.', {
    prompts: ['/explain-interface how is the copy page animation on interfaces.dev built?'],
  }),
  jakub('break', 'Renders a component you choose under every scenario that can reach it on a temporary page and stress tests it.'),
  jakub('build-design', 'Builds UI from a Figma file or a design image so it matches the design, using the project’s existing tokens and components.'),
  jakub('state-machine', 'Renders every state of a component you choose on a throwaway page, with mock data and a switcher, so you can work on each state.'),
  jakub('variant', 'Builds multiple variants of a component you’re working on and helps you iterate and pick one.'),
  jakub('afk', 'Works through a project while you’re away, finding improvements and new ideas, building the best of them on a local branch and leaving a report for when you’re back.', {
    prompts: ['/afk look into assets for the skills page'],
  }),
  jakub('upskill', 'Studies a project and your past agent sessions on it, proposes the skills, hooks and automations that would have saved you the most time, then builds the ones you pick.'),
  {
    slug: 'make-interfaces-feel-better', pack: 'jakub',
    summary: 'A lightweight skill made before the /better collection. It helps with the small details that make interfaces feel better, and is installed separately from the collection.',
    source: 'https://github.com/jakubkrehel/make-interfaces-feel-better',
    install: 'npx skills add jakubkrehel/make-interfaces-feel-better',
  },

  // ── Transitions.dev (transitions.dev/skill.html) ──
  {
    slug: 'transitions-dev', pack: 'transitions', title: 'Transitions Skill',
    summary: 'Teaches your coding agent product motion: every transition from the library, and the commands to apply and refine them.',
    source: 'https://transitions.dev/skill.html',
    install: 'npx skills add Jakubantalik/transitions.dev',
    invoke: 'transitions apply',
    does: [
      'Installs the main skill with the library of 35+ production-ready transitions',
      'Works with Claude Code, Cursor, GitHub Copilot, Codex and Gemini CLI',
      'Each command lists the plain-words phrases that route to it, so you can type it or say it',
    ],
    commands: [
      { cmd: 'transitions reveal', what: 'Lists every transition in the skill as a numbered text list, handy when you have forgotten what is in the catalog.' },
      { cmd: 'transitions review', what: 'Scans the whole project for ad-hoc transitions, hardcoded durations and custom keyframes, then prints a per-file list of where a library transition would slot in. Read-only.' },
      { cmd: 'transitions apply', what: 'Detects the best-fit transition for your current cursor context, proposes it with a one-line rationale, then installs it after you confirm. Name one to skip detection: transitions apply menu-dropdown.' },
      { cmd: 'transitions refine', what: 'Scans for ad-hoc transitions and hardcoded durations, then suggests the matching motion token, judged by what each token is for. Read-only.' },
      { cmd: 'transitions polish', what: 'Layers open/close, hover in/out, and stagger and delay rules on top of refine, plus distance coverage. Read-only. Needs the Polish skill.' },
    ],
    prompts: [
      'Update dropdowns transition based on transitions-dev skill',
      'Update all icon swap transitions based on transitions-dev skill',
      'Update all modals transitions based on transitions-dev skill',
    ],
    when: 'Paste one prompt to your agent in a project that has the skill installed. It picks the matching recipe, adapts it to your selectors and shows the diff.',
    pairs: ['transitions-polish'],
  },
  {
    slug: 'transitions-polish', pack: 'transitions', title: 'Transitions Polish',
    summary: 'An add-on that aligns motion you already have to the transitions.dev token scale. Works alongside the main skill or on its own.',
    source: 'https://transitions.dev/skill.html',
    install: 'npx skills add Jakubantalik/transitions.dev -s transitions-polish',
    invoke: 'transitions polish',
    pairs: ['transitions-dev'],
  },
  {
    slug: 'craftwork-design', pack: 'craftwork', title: 'Craftwork Design',
    summary: 'Real fonts, icons, components and references instead of defaults.',
    source: 'https://craftwork.design/skill',
    install: 'npx -y @craftwork-design/wizard@latest add --all',
    installNote: 'The wizard finds Claude Code, Codex, Cursor and other agents on your machine and adds the skill to each of them. It needs Node.js. Searching is free. Paid resources download with a Pro plan.',
    prompts: [
      'Build a pricing page for a budgeting app. Keep it calm and friendly.',
      'Restyle our onboarding. It looks generic. Keep our tokens and fonts.',
      'Add an empty state to the projects list with an illustration in our style.',
      'Make a dark landing for a CLI tool, with an animated terminal and one accent.',
    ],
    when: 'Describe the page the way you would brief a designer. The agent answers with a one-line design read before it writes code. If the read is off, correct it in one sentence.',
    does: [
      'Taste. The agent reads the brief, names a direction, sets how bold, animated and dense the page should be, and avoids the defaults that make AI-built pages look alike.',
      'Resources. Through the Craftwork MCP server it studies real websites first, then picks layouts, components, fonts and icons from one style. Illustrations only when a page needs one.',
      'Keeps the agent proactive by remembering the user’s project with consent and offering seasonal pages ahead of local holidays.',
    ],
  },
  {
    slug: 'remotion-markup', pack: 'remotion', title: 'Remotion Markup',
    summary: 'Best practices for writing Remotion React markup.',
    source: 'https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/SKILL.md',
    install: 'npx skills add https://github.com/remotion-dev/skills --skill remotion-markup',
    invoke: '/remotion-markup',
    prompts: ['/remotion-markup Create an animated title card using Inter.'],
    when: 'Use this for knowledge about compositions, animations, layout, typography, media elements, effects, audio, fonts, timing.',
    pairs: ['remotion-best-practices'],
  },
  {
    slug: 'remotion-best-practices', pack: 'remotion', title: 'Remotion Best Practices',
    summary: 'Router for all Remotion skills',
    source: 'https://github.com/remotion-dev/skills/blob/main/skills/remotion-best-practices/SKILL.md',
    install: 'npx skills add https://github.com/remotion-dev/skills --skill remotion-best-practices',
    invoke: '/remotion-best-practices',
    does: ['This skill encompasses all other skills.'],
    when: 'Use it if you are not sure which specific skill to use.',
    pairs: ['remotion-markup'],
  },
];

export const PACK = Object.fromEntries(PACKS.map((p) => [p.id, p])) as Record<PackId, Pack>;
export const SKILL = Object.fromEntries(SKILLS.map((s) => [s.slug, s])) as Record<string, Skill>;
export const nameOf = (s: Skill) => s.title ?? s.slug;
