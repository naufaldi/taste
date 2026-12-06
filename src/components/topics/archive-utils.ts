import type { SaveType } from '@/data/saves';

export type ArchiveIntent = 'rules' | 'examples' | 'references' | 'taste';
export type ArchiveKindFilter = 'all' | SaveType;

export interface ArchiveSave {
  slug: string;
  type: SaveType;
  title: string;
  source?: string;
  thumb?: string;
  palette?: boolean;
  why: string;
  topicLabels: string[];
  hasSkill: boolean;
  relationship: 'topic' | 'proof';
}

export interface TopicLearning {
  title: string;
  detail: string;
  sourceSlug: string;
  sourceTitle: string;
}

export interface PaletteToken {
  token: string;
  color: string;
  share: number;
}

interface SaveGuidance {
  useFor: string;
  steal: string;
  need: ArchiveIntent;
}

export const intentMeta: Record<ArchiveIntent, { label: string; description: string }> = {
  rules: {
    label: 'Learn rules',
    description: 'Turn references into repeatable checks.',
  },
  examples: {
    label: 'Study examples',
    description: 'Start with shipped artifacts and visual evidence.',
  },
  references: {
    label: 'Find references',
    description: 'Open libraries when you need more raw material.',
  },
  taste: {
    label: 'Explain taste',
    description: 'Trace why one option feels better.',
  },
};

export const intentOrder: ArchiveIntent[] = ['rules', 'examples', 'references', 'taste'];

const guidance: Record<string, SaveGuidance> = {
  'component/agent-ledger': {
    useFor: 'When one action changes dependent state and the interface should admit it.',
    steal: 'Preview consequences on hover, before the click.',
    need: 'examples',
  },
  'component/morphing-dialog': {
    useFor: 'When a detail view opens from one item in a grid of similar items.',
    steal: 'Carry the chosen card’s image and title into the larger view.',
    need: 'examples',
  },
  'component/ai-citation': {
    useFor: 'When readers need to check a claim without losing their place.',
    steal: 'Open the source beside the claim, with enough to judge it and a link out.',
    need: 'examples',
  },
  'component/chat-composer': {
    useFor: 'When a draft can grow long and the send action must stay in reach.',
    steal: 'Cap the draft height so the action row never leaves the screen.',
    need: 'examples',
  },
  'component/animated-accordion': {
    useFor: 'When a row reveals content and the trigger should say it is open.',
    steal: 'Let the chevron and the reveal tell the same story, and work without motion.',
    need: 'examples',
  },
  'component/streamed-details': {
    useFor: 'When progress details help but should not take over the answer.',
    steal: 'Fold optional details away and never close them while someone reads.',
    need: 'examples',
  },
  'component/tool-fallback': {
    useFor: 'When a tool call has no custom card and still needs a clear state.',
    steal: 'Lead with the action and its status, and make failure look different from waiting.',
    need: 'examples',
  },
  'component/text-reveal': {
    useFor: 'When you are tempted to pace a headline with scroll.',
    steal: 'Pace one editorial line with scroll, never text people need to scan.',
    need: 'examples',
  },
  'blog/7-practical-animation-tips': {
    useFor: 'When motion feels slow, vague, or hard to defend.',
    steal: 'Turn easing, scale, origin, and duration into checks before polishing.',
    need: 'rules',
  },
  'blog/agents-with-taste': {
    useFor: 'When one option feels better but the reason is still hard to say.',
    steal: 'Write the reason in words a teammate or agent can reuse.',
    need: 'taste',
  },
  'color/linear-dark': {
    useFor: 'When a dark interface needs hierarchy without relying on accent color.',
    steal: 'Build the gray scale first, then let color carry meaning only.',
    need: 'rules',
  },
  'website/linear': {
    useFor: 'When a dense product page needs restraint, hierarchy, and quiet confidence.',
    steal: 'Let spacing, type, and neutral color do the work before adding decoration.',
    need: 'examples',
  },
  'source/60fps': {
    useFor: 'When you need evidence from shipped interfaces instead of memory.',
    steal: 'Scrub real interface motion frame by frame before copying it.',
    need: 'examples',
  },
  'source/inspora': {
    useFor: 'When you need broad visual references across websites, logos, and icons.',
    steal: 'Compare structure and composition before collecting surface style.',
    need: 'references',
  },
  'source/fontinlogo': {
    useFor: 'When a logo or brand reference depends on identifying the typeface.',
    steal: 'Start with the letterform evidence, then check how much was customized.',
    need: 'references',
  },
  'source/motionsites': {
    useFor: 'When you need motion ideas for landing pages or generated sections.',
    steal: 'Borrow the structure of a motion section, not only its surface effect.',
    need: 'references',
  },
  'source/recent': {
    useFor: 'When you need current website references with strong art direction.',
    steal: 'Study the composition first, then write down what makes it feel current.',
    need: 'references',
  },
  'source/landdding': {
    useFor: 'When you need a quick scan of landing-page patterns and section ideas.',
    steal: 'Collect the section sequence before copying any individual visual.',
    need: 'references',
  },
};

const fallbackGuidance: Record<SaveType, SaveGuidance> = {
  blog: {
    useFor: 'When the design decision needs a written reason, not another visual example.',
    steal: 'Extract the rule in words someone else can reuse.',
    need: 'rules',
  },
  component: {
    useFor: 'When behavior matters more than a static visual reference.',
    steal: 'Inspect the state change, feedback, and timing before copying the form.',
    need: 'examples',
  },
  website: {
    useFor: 'When a complete interface example is more useful than an isolated component.',
    steal: 'Study hierarchy and restraint before borrowing a surface treatment.',
    need: 'examples',
  },
  color: {
    useFor: 'When the palette needs roles and proportions, not just attractive colors.',
    steal: 'Write down the role of each color before using it.',
    need: 'rules',
  },
  source: {
    useFor: 'When you need more raw material before making the design decision.',
    steal: 'Collect structure first, then write down what is worth repeating.',
    need: 'references',
  },
};

export const guidanceFor = (save: ArchiveSave): SaveGuidance => guidance[save.slug] ?? fallbackGuidance[save.type];

const kindLabels: Record<SaveType, string> = {
  blog: 'Essay',
  component: 'Interactive component',
  source: 'Reference library',
  website: 'Website',
  color: 'Palette',
};

export const kindLabelFor = (save: ArchiveSave) => {
  if (save.type === 'blog' && save.hasSkill) return 'Essay · skill source';
  return kindLabels[save.type];
};

// Essays render as a text card even when they carry a cover image, so only a
// non-essay screenshot or palette counts as something to look at.
export const hasVisualEvidence = (save: ArchiveSave) =>
  save.type !== 'blog' && Boolean(save.palette || save.thumb);

export const hostOf = (url?: string) => {
  if (!url) return 'Local breakdown';
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
};

const typeRank: Record<ArchiveIntent, SaveType[]> = {
  rules: ['blog', 'color', 'component', 'website', 'source'],
  examples: ['component', 'website', 'source', 'color', 'blog'],
  references: ['source', 'website', 'component', 'color', 'blog'],
  taste: ['blog', 'color', 'website', 'component', 'source'],
};

export const sortSavesForIntent = (saves: ArchiveSave[], intent: ArchiveIntent) => {
  const originalIndex = new Map(saves.map((save, index) => [save.slug, index]));
  const rank = typeRank[intent];

  return [...saves].sort((a, b) => {
    const aGuidance = guidanceFor(a);
    const bGuidance = guidanceFor(b);
    const needDelta = Number(aGuidance.need !== intent) - Number(bGuidance.need !== intent);
    if (needDelta) return needDelta;

    const typeDelta = rank.indexOf(a.type) - rank.indexOf(b.type);
    if (typeDelta) return typeDelta;

    return (originalIndex.get(a.slug) ?? 0) - (originalIndex.get(b.slug) ?? 0);
  });
};

export const filterSavesByKind = (saves: ArchiveSave[], filter: ArchiveKindFilter) => (
  filter === 'all' ? saves : saves.filter((save) => save.type === filter)
);

export const kindOptionsFor = (saves: ArchiveSave[]) => {
  const order: SaveType[] = ['source', 'blog', 'component', 'website', 'color'];
  const options = order
    .map((type) => ({ id: type as ArchiveKindFilter, label: kindLabels[type], count: saves.filter((save) => save.type === type).length }))
    .filter((option) => option.count > 0);

  return [{ id: 'all' as ArchiveKindFilter, label: 'All', count: saves.length }, ...options];
};
