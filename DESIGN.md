# Taste design system

Taste is built on **Fluid Functionalism** components from the official registry, wearing Taste's paper-and-ink palette and Plus Jakarta Sans. It reads as a public notebook: warm-neutral paper, near-black ink, ink blue only for small marks and focus. The saved artifacts supply the visual variety; the archive chrome stays quiet.

- [UI.md](UI.md) says which component to use where. Every product control is a registry component; [UI.md](UI.md#custom-ui-with-no-fluid-equivalent) lists the few that are not, and why.
- The [project Fluid Functionalism skill](.agents/skills/fluid-functionalism/SKILL.md) owns the motion and composition rules. Read its craft section before composing a component.
- [Shared UI style](docs/style/ui.md) supplies the palette and contrast foundation. [Site contract](docs/site-contract.md) owns product and content rules.

## Palette to Fluid roles

Fluid components read stock shadcn and Fluid tokens. `src/styles/global.css` fills every one of them from Taste's paper ramp, so a registry install never brings its own colors. Never set a Fluid token to a raw value; point it at a Taste role.

| Fluid role | Taste value | Seen as |
| --- | --- | --- |
| `--background`, `--surface-2`…`--surface-8` | `--color-page` (paper 50) | Inset content pane, dialogs, popovers |
| `--surface-1` | `--color-surface` (paper 100) | Sidebar canvas around the inset pane |
| `--foreground` / `--muted-foreground` | `--color-text` (900) / `--color-text-muted` (700) | Body and supporting text |
| `--border` | `--color-line` (200) | Card outlines, dividers |
| `--hover` / `--active` | ink at 5% / 8% | Fluid hover fill, selected row, pressed state |
| `--tint` / `--tint-hover` | ink at 8% / 6.5% | Secondary button fill |
| `--pen-tint` (Taste role) | ink blue at 7% | Emphasis tint: the topic inspector's takeaway only |
| `--selected` | paper 300 | Reserved for Fluid's merged selection (no installed component reads it yet) |
| `--shadow-color` | ink at 7% | Every `--shadow-1`…`--shadow-8` elevation step |
| `--focus-ring` | `--color-accent` (ink blue) | Keyboard focus ring, the only blue in the chrome |
| `--fluid-accent` | `--color-text` (ink) | Switch track when on, since fills stay ink |
| `--destructive` | `--color-error` | Destructive button text and wash |

Ink blue appears only as small marks: the hero's emphasized word, section and list numbers, counts, the current table-of-contents item, link hover, the focus ring and text selection. Fills and selected rows stay ink. The one blue fill is `--pen-tint` behind the inspector's takeaway, so the lesson a save proves is the only colored block in the dialog. Taste is light only: the `.dark` block that Fluid installs was removed and must stay out.

## Typography

One face, Plus Jakarta Sans (self-hosted variable, 200–800), for headings, reading and controls; Source Code Pro only for code and numeric metadata. Weights are Fluid's three: 400 text, 550 headings and selected items, 700 the display only. Jakarta has no optical-size axis, so Fluid's `'opsz'` setting is ignored and labels widen slightly when they get heavier; Fluid's ghost-span labels already reserve that width.

| Role | Size / line | Token | Used by |
| --- | --- | --- | --- |
| Display | 28/34 (24/30 under 768px) | `--type-display` | Page `h1` |
| Section | 20/26 | `--type-section` | `h2`, Save preview and inspector titles |
| Title | 16/22 | `--type-title`, Fluid `--fs-title` | Card titles |
| Reading | 16 / 1.55 | `body` | Ledes, articles, search field on touch |
| Subtitle | 14/20 | `--type-subtitle`, Fluid `--fs-subtitle` | Supporting copy |
| Control body | 13/20 | Fluid `--fs-body` | Inside every Fluid control and sidebar row |
| Caption | 13/18 Taste content; 12/16 inside Fluid | `--type-caption`, `--fs-caption` | Kind labels, metadata |

Section (20px) is a Taste role Fluid does not have. Inside a Fluid component use its `--fs-*` roles; in Taste-authored content use `--type-*`. No uppercase, no manual tracking, no eyebrow labels above headings.

## Density and spacing

- Fluid's default size step everywhere: 36px controls, 32px sidebar rows, 8px gaps. The 28px compact step appears only on small buttons inside quoted demos.
- Touch screens raise Fluid buttons, inputs, sidebar rows, breadcrumb links and tabs (Index's topic filter among them) to 44px (one `pointer: coarse` rule in `global.css`), because the house style's 44px touch floor outranks Fluid's density. Add a new control's selector to that rule.
- Content pane: 32px top padding (24px under 768px), 16–40px sides, 1200px max width. The archive grid follows the pane, not the viewport: 1 column below 480px, 2 from 480px, 3 from 780px.
- Save pages: one centered article column up to 720px. "On this page" joins as a 160px right rail, 56px away, only when the pane fits all three (936px); its rows are 32px under a fine pointer and 44px on touch.

## Surfaces, shape and motion

- **Surfaces.** The `inset` Sidebar sits on `--surface-1`; content lives in the inset pane at `--surface-2` with `--shadow-2`. Dialogs take Fluid's elevation (`surface + 4`). Cards are outlined tiles (`border="outlined" separated`) because artifacts need a frame against paper.
- **Shape.** Fluid `rounded`: 8px controls and rows, 12px cards and dialogs. Artifact images inside cards stay square-cornered.
- **Motion.** Fluid's spring tiers only (`@/lib/springs`): fast 80ms for hover and selection, moderate 160ms for the drawer and tabs, slow 240ms for dialogs, each exiting one step quicker. Every island wraps `FluidProvider`, which sets `MotionConfig reducedMotion="user"`: with reduced motion, slides and scales drop and fades stay. Reading content never animates on its own (no scroll reveals, no staggered entrances, no motion on first load); the exceptions are changes a reader asks for. Search and topic results move as one gesture on the moderate tier: a removed result fades out where it stood (its copy leaves layout at once, so the rest slide into the gap while it fades), the rest spring to their new places, and a new result fades in from 0.96 scale; no stagger, and a keystroke mid-flight carries on from where things are. With reduced motion only the fades play. The other exception is the page change: the outgoing page fades out in 140ms and the incoming content pane fades in from 12px to the side in 220ms on `--ease-out`, from the right going forward and from the left on Back. The sidebar and toolbar hold still. With reduced motion only the fades play.

## Decisions

- **2026-12-02 · Fluid components, not lookalikes.** Every control comes from the official registry (Radix flavor) and stays stock so re-installs keep working; Taste changes tokens and composition, never installed files. Supersedes the earlier "adapt, don't replace" note.
- **2026-12-02 · Sidebar is a drawer below 768px.** Fluid's Sidebar sheet replaces the in-flow disclosure: it traps focus, locks scroll, closes on Esc or the scrim, and returns focus to the trigger. Without JavaScript a `<noscript>` style in `Base.astro` keeps the sidebar in-flow on phones and hides controls that need JS, so navigation never depends on hydration.
- **2026-12-02 · Neutral selection.** The current page and the active filter use Fluid's ink-tinted `--active` fill and heavier label, not the earlier blue tint. Blue is kept for focus so selection, hover and focus stay distinct.
- **2026-12-02 · Corners.** Controls move from 4px to Fluid's 8px `rounded` shape so they stay concentric inside 12px cards and dialogs.
- **2026-12-02 · Typography.** Plus Jakarta Sans chosen over Inter, Instrument Sans, IBM Plex Sans, Hanken Grotesk and Bricolage Grotesque for a warmer notebook voice that still holds compact UI. The index hero's single blue word is an editorial exception.
- **2026-12-02 · Browser and install icons.** Reuse the sidebar's paper-on-ink archive mark so Taste is recognizable outside the site. Thicken the glyph enough to read at 16px.
- **2026-12-03 · Takeaway tint.** The topic inspector's takeaway sits on ink blue at 7% (`--pen-tint`) behind its 2px ink-blue rule, so the lesson a save proves is the one colored block in the dialog; the facts below drop to muted caption labels with ink values. This is Taste's one exception to the shared no-tint, no-accent-area rule. The label inside stays muted, because headings are never in the accent and ink blue on the tint measures APCA Lc 73.9, under the house 75.
- **2026-12-03 · The shell holds still between pages.** The primary nav sits directly under the brand on every page (since 2026-12-07 it is all the sidebar holds); a collapsed sidebar stays collapsed on the next page; every page intro uses the one `.lede` rule. Classic scrollbars were checked and do not move the content's left edge, so the root has no `scrollbar-gutter`.
- **2026-12-03 · Reading text and text-only evidence on the scale.** Reading-page summaries and section paragraphs use the Reading role at `32em` (Jakarta's wide `ch` made `65ch` about 86 characters), the mono numerals and labels measured in #14 are at least 12px, and title images that only repeat the `h1` are removed. On the Evidence wall, an essay's frame shows only its first extracted rules from that topic, and a save with no image or rules adds no frame, since the card copy already gives its kind and title. The inspector's text-only pane is tracked in #12.
- **2026-12-04 · One sidebar, contents on the right.** Save pages had the site sidebar plus a 180px contents column with "← Index"; at 1024px the pair left the article 465px. The contents list became a right rail that appears only where its space would otherwise be empty, "← Index" went (the sidebar and breadcrumb already lead there), and the breadcrumb now ends with the page's own name, as on Fluid's docs pages.
- **2026-12-04 · Claims are rows, not cards.** A save page's claim lists (`great()` in `saves.ts`: Color, Animation, Why it's great) were stacks of identical gray boxes, each with a ring and a blue left rule, which read as generated. They now use the takeaway list's hairline rows. Where a claim comes from (Observed, My recreation) is a muted caption beside its title, not a colored uppercase pill, so it stays in the palette and the no-uppercase rule. Section paragraphs get 12px between them. A redesign of Why it's great is still open in #11.
- **2026-12-04 · Page changes animate; reading content still doesn't.** Narrows "reading content never animates in" so it allows a page change the reader caused: a link, Back or Forward, or a link that redirects. A hard cut between two pages that share a shell makes the shell look as if it reloads; a short dissolve shows that only the content changed. It uses the browser's cross-document view transitions rather than a client router, so every page stays a full static load with the browser's own scroll restoration, focus reset and back/forward cache, and browsers without support keep the instant cut. The exit is quicker than the entrance and the entrance's ease-out lands most of its travel within the first ~80ms, so navigation still feels instant. Typing a URL or reloading never animates (browsers skip those).
- **2026-12-07 · Skills is a command sheet.** `/skills/` and one page per skill, chosen from three prototypes (Notebook rows by pack, Command sheet, By job tabs). A reader comes for the command and the prompt, so the index is a searchable sheet whose rows copy their install line, and a skill page leads with Installation, then Commands and Try it as copyable blocks, as transitions.dev does. Notebook only scrolled through 53 skills; By job's task groups were Taste's guess, not the authors'. Skills sits after Topics in the primary nav.
- **2026-12-07 · Search results move; they don't stagger.** On Index and Skills, filtering cut cards in and out with no motion, so a result looked as if it was simply gone. Removed, remaining and new results now animate together as one interruptible FLIP motion (`use-flip-list.ts`) on `spring.moderate`, because one gesture keeps up with typing and staggers don't (choreograph: no stagger on high-frequency UI). It narrows "reading content never animates on its own" the same way page changes did: the reader caused it. The empty state enters the same way. The Index and Skills search fields are one `SearchInput`: Fluid `Input` with a leading search icon and a ghost clear `Button` (Esc clears too), replacing the sidebar's `SidebarSearchField` and the browser's own clear ×.
- **2026-12-07 · The sidebar is navigation only.** Index's search and topic filter moved from the sidebar into the page, between "All saves" and the grid, because the sidebar changed shape on every other page and read as broken. Filtering only ever acts on the Index grid and lives in memory, so showing the controls on other pages would have meant nothing; Skills already kept its search in the page, as Fluid's docs keep page controls out of their nav. Phones now see the controls without opening the drawer. The filter is Fluid `Tabs` (one filter, one result region, like the Evidence wall), 44px on touch and scrolling sideways at phone widths. The archive is at least a viewport tall, so a short result can't pull the scroll position and the tabs just pressed out from under the pointer. Rejected: filters on every page that link back to a filtered Index (two destinations for "Motion", next to `/topics/motion/`), and search alone on every page (a second search box on Skills).

## Quoted artifacts

Reproduce the studied interface inside the artifact, even when it uses other colors or corners. Use Taste roles on the controls and frame around it. The Linear dark demo (`LinearDarkDemo.tsx`) is the one place Fluid components wear another palette: it rewrites the Fluid tokens on a `.linear-dark` wrapper, so only that frame turns dark. Its low-contrast body text appears only behind the switch that demonstrates the failure; the explanation around it stays in Taste's palette. Use `object-fit: contain` on index thumbnails so the archive's uniform cover does not crop the work being studied.

**2026-12-07 · Long studies keep evidence in the article.** Each screenshot has its own lesson and source credit above it. A reader can scan those captions in sequence or use the existing contents rail to jump to the senior review and exercise. Figures stay static and load lazily rather than hiding evidence behind a carousel; their dimensions reserve the page space as they load.
