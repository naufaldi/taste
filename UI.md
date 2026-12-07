# Taste UI implementation

Read [DESIGN.md](DESIGN.md) for the palette mapping, type roles and decisions. This file says which component to use where. Every product control is an official [Fluid Functionalism](https://www.fluidfunctionalism.com) registry component (Radix flavor) under `src/components/ui/`, `src/lib/` and `src/hooks/`.

## Rules for every change

- Install from the registry; never hand-build a lookalike. A control restyled to look like Fluid is a bug. `npx shadcn@latest add https://www.fluidfunctionalism.com/r/<name>.json`, then diff before any `--overwrite`.
- Never edit installed files to change color, timing or hover. Change the token in `global.css` or compose around the component. The one shim is `src/lib/next-link.tsx`: Fluid's Card imports `next/link`, and `astro.config.mjs` aliases it to a plain anchor.
- Wrap every React island's root in `FluidProvider` (`@/lib/fluid-provider`). Islands are separate React roots, so each needs its own reduced-motion, shape and size context.
- Render Fluid components from React, not straight from `.astro` when they take element children: Astro passes children as static HTML, so `asChild` silently renders a bare link. Wrap them in a small `.tsx` component, as [`TopicTags.tsx`](src/components/TopicTags.tsx) does; it renders without hydration.
- Colors come from Taste roles or the Fluid roles mapped onto them, never raw values and never `--color-paper-*` in chrome.

## Shell: Sidebar

[`SiteShell.tsx`](src/components/shell/SiteShell.tsx) is the only layout, rendered by [`Base.astro`](src/layouts/Base.astro) as a `client:load` island around the page slot. It composes `SidebarProvider` → `Sidebar variant="inset"` → `SidebarInset`, with `SidebarTrigger` and `Breadcrumb` in the inset's toolbar.

- Add a destination as a `SidebarMenuItem` > `SidebarMenuButton asChild icon={…}` around an `<a>`. The current page gets `aria-current="page"`; a detail page marks its section with `location`.
- Controls scoped to one page join the sidebar through `Base`'s props (the index passes `topics`). Filters are `SidebarMenuButton` with `aria-pressed` and `aria-current={undefined}`, plus a `SidebarMenuBadge` count. Search is `SearchInput` (Fluid `Input`, search icon, ghost clear `Button`), the same field as on `/skills/`; its results animate with `useFlipList` (DESIGN.md "Motion"). Page controls go below the primary nav, never in `SidebarHeader`, so Index, Topics, Skills, Notes and About start at the same place on every page.
- The desktop open state persists in Fluid's `sidebar_state` cookie. Pages are static, so a head script in `Base.astro` marks a collapsed sidebar before first paint and `SiteShell` hands that state to the provider on hydration. If the shell has not started hydrating 3s after `load`, the script drops that mark so primary navigation stays visible.
- Page changes are a cross-document view transition (`@view-transition` in `global.css`; DESIGN.md "Motion"). Only `.site-content` moves, and it is named only on the incoming page, so the shell holds still and scroll position never moves a snapshot; a head script in `Base.astro` unnames it on the outgoing page and marks Back. `<link rel="expect" href="#main" blocking="render">` holds the first render until the content pane is parsed, so the new page is never captured blank. Don't add a client router or per-page `view-transition-name`s.
- Below 768px the same sidebar is Fluid's drawer. Don't add a second mobile menu. `SiteShell` returns focus after the drawer closes; the `<noscript>` style in `Base.astro` is the no-JS fallback.
- The breadcrumb marks a section as the current page only on that section's own URL; inside it (a save, a topic) the section is a link and the page's own title follows as the current page.

## Buttons: Button

Use `Button` for in-place actions. Use `Button asChild` around an `<a>` when the action navigates; never `onClick={() => location.assign(…)}`. Variants: `primary`, `secondary`, `tertiary`, `ghost`, `destructive`. Nothing else exists.

```
Is it destructive or irreversible?
 ├── Yes → variant="destructive", with a specific label
 └── No
      ├── The single main action of this surface? → primary (the default; one per surface)
      ├── An icon-only control in chrome (dialog bar, toolbar)? → ghost, size="icon", aria-label + Tooltip with the same words
      ├── A color swatch that copies its value? → ghost, size="icon", so only the color marks the cell at rest
      └── Otherwise → tertiary (outlined); secondary only for a quiet filled alternative
```

```tsx
// Correct: navigation keeps link semantics.
<Button asChild><a href={`/${save.slug}/`}>Open dissection</a></Button>
// Incorrect: "outline" and "default" no longer exist, and this hides a link in a button.
<Button variant="outline" onClick={() => location.assign(href)}>Open</Button>
```

Icons go in `leadingIcon` / `trailingIcon` (`<Button trailingIcon={ArrowRight}>`), not as children, so Fluid can space them and thicken the stroke on hover.

## Overlays: Dialog and Tooltip

Use `Dialog` for anything modal. Controlled dialogs without a `DialogTrigger` return focus with `onCloseAutoFocus` and move initial focus to the `DialogTitle` (`tabIndex={-1}`) with `onOpenAutoFocus`.

- Save preview: `DialogContent size="lg"` with Fluid's built-in close button (the default `showCloseButton`).
- Topic inspector: `DialogContent position="top" showCloseButton={false} className="… p-0"`, because its own bar holds the stepper buttons and the close. It is `size="xl"` with a visual pane only when the save has a screenshot or palette (`hasVisualEvidence`), and `size="lg"` with one reading column otherwise. The top anchor and centered steppers keep the arrows still while stepping changes the width. That close is `DialogClose asChild` around a ghost icon `Button`.
- Name every icon-only button with `aria-label` and a `Tooltip` with the same words. Put neighboring icon buttons in one `TooltipGroup`, all with the same `side`.

## Choosing and switching: Card and Tabs

- One choice that re-sorts the page, with a description per option → `CardGroup columns={2} separated border="outlined"` of `Card onClick selected` (the topic intent picker). Fluid sets `aria-pressed` only on the selected card, so `TopicArchive` marks the rest `false` after each change.
- A list of saves → `CardGroup separated border="outlined"` of `Card href label`. Secondary actions go in `CardFooter` so they sit above the stretched link.
- A reading page's links out (`ArticleLinks`): the original source is a `secondary` Button with `ArrowUpRight`, its topics are `tertiary` Buttons.
- One filter controlling one result region → `Tabs` + `TabsItem label`, with the region in a `TabsPanel` sharing `idPrefix` (Evidence wall).

## Custom UI with no Fluid equivalent

These stay hand-built. Each is a reading or editorial element, not a lookalike control:

- **Evidence wall tiles** (`TopicArchive.tsx`). A CSS-columns masonry of links that open the inspector but still navigate on modifier-click. `CardGroup` is a fixed grid and `Card.onClick` receives no event, so it can't preserve the link.
- **Topic list, Notes list and detail-page table of contents** (`.astro` pages). Static navigation with no state; a scroll spy marks the current section. The detail-page contents is the "On this page" right rail, shown only on wide panes. The topic page's back link is a ghost `Button` (`BackLink` in `ArticleActions.tsx`), and previous/next is a `CardGroup` of `Card href` (`PrevNext.tsx`).
- **Claim lists** (`great()` in `saves.ts`, `.great` in `global.css`). Reading content in a save's sections: hairline rows of title, optional provenance caption, and muted explanation. Don't wrap claims in `Card`, a fill or a colored rule; a stack of equal boxes is the pattern this replaced.
- **Skill rows** (`SkillIndex.tsx`, `.skill-rows` in `global.css`). Reference rows on `/skills/` and in a skill's "Pairs with": a link holding the command and summary, and a ghost icon `Button` that copies the install line, all icon buttons in one `TooltipGroup`. Install lines, commands and prompts are Fluid `CodeBlock`; the search is `SearchInput`, and rows and packs animate with `useFlipList` like the Index cards.
- **Quoted demos** (`src/components/demos/`). They reproduce the studied interface, including its own controls (the Ledger's Undo buttons and the popover samples). Everything else that is pressable in them, the press samples, speed, Replay and Copy, is Fluid `Button`.
  The Linear dark demo goes the other way: its comment card is real Fluid `Card`, `Input` and `Button`, themed by token overrides on `.linear-dark`, with `Switch` and `CodeBlock` in the Taste chrome around it. Its actions only change local demo state.

## Verify

Check keyboard focus, dismissal and focus return for both dialogs and the drawer, and reduced motion (slides and scales drop, fades stay). Compare screenshots at 390px and 1440px, plus 320px and the drawer open. Run `npm run build` before handoff.
