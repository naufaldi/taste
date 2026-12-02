# Taste UI implementation

Read [DESIGN.md](DESIGN.md) for the design decisions. This file documents the components and roles available to Taste code; [shared UI style](docs/style/ui.md) applies unless a Taste exception is recorded there.

## Tokens

Use roles from [`src/styles/global.css`](src/styles/global.css) in CSS or the equivalent Tailwind utilities (`bg-page`, `text-text-muted`, `border-line-control`). Never use `--color-paper-*`, raw brand values, or a new palette for site chrome. The ramp belongs to the theme; actual swatches inside quoted artifacts are content.

| If you need | Use |
| --- | --- |
| Main canvas, input, modal panel, selected row | `--color-page` |
| Sidebar canvas, neutral hover on paper | `--color-surface` |
| Decorative divider or card rule | `--color-line` |
| A visible boundary for a control | `--color-line-control` |
| Headline, body, focus outline, primary fill | `--color-text` |
| Metadata, supporting text, placeholder | `--color-text-muted` |
| Filled-action hover / text on a filled action | `--color-fill-hover` / `--color-page` |
| Current or selected label, active dot, link hover | `--color-accent`, never a filled action |
| Current primary navigation row, selected Evidence wall filter | `--color-selection` (ink blue mixed with paper) |
| Error or destructive action | `--color-error` |
| Modal backdrop | `--color-backdrop` (40% ink) |

Use `--radius-control` (4px) for controls, `--radius-panel` (12px) for modals and `--radius-artifact` (0) for artifacts. Keep photos and screenshots square.

Use `--font-body` (self-hosted Plus Jakarta Sans Variable, with a separate italic file) for the site UI and reading. Reserve `--font-mono` (Source Code Pro) for code and numeric metadata. The live site follows Fluid's regular (400), semibold (`--weight-strong`, 550), and display (`--weight-display`, 700) weights. Pair them with the role tokens from `global.css`: display 28/34px (24/30px narrow), section 20/26px, card title 16/22px, subtitle 14/20px, and caption 13/18px. Keep reading copy and search fields at 16px. Keep captions in sentence case; don't add tracking or an eyebrow to establish hierarchy.

## Sidebar and archive

[`Base.astro`](src/layouts/Base.astro) owns site navigation. Put links in its primary nav, not in a second header or an icon-only rail. Follow the [Fluid Sidebar Menu](https://www.fluidfunctionalism.com/docs/sidebar): the current destination has its own filled row and `aria-current`; hover travels independently and keyboard focus keeps a visible ring. `sidebar-search` and `sidebar-filters` are optional slots for controls scoped to the current page; they do not affect the other routes. On the index, topic buttons use `aria-pressed` and a blue dot. Keep text labels even when icons are present.

Use a single moving highlight for each contiguous mouse-hover group. Native keyboard focus still uses a visible outline; don't simulate keyboard or touch as hover. Keep label width fixed between states, and do not animate layout properties for feedback. The Astro shell uses `--duration-fast` (80ms) for control feedback and `--duration-enter` / `--duration-exit` (240/160ms) for its native preview. React islands use the spring tiers with reduced motion scoped to the island; don't add an app-wide hydration wrapper around static pages.

[`SaveCard.astro`](src/components/SaveCard.astro) is the index card. Use its normal detail link to navigate and its separate Preview button to inspect in place. Don't wrap the card and its button in an anchor. The archive grid follows the space in the content pane, not viewport width: one column below 480px, two from 480px, three from 780px.

## Astro controls

Use `.taste-control` for a native button in the Astro shell or an action-styled link in the index. It is outlined by default. Add `.taste-control-primary` only to the main action in its surface. Use a text link for ordinary navigation and the React `Button` for interactive React islands. Keep the hit area at least 44 × 44px and give icon-only controls an accessible label.

```astro
<!-- In-place action -->
<button class="taste-control" type="button" data-preview aria-haspopup="dialog">Preview</button>
<!-- Not a button: this navigates to a different page -->
<a class="taste-control taste-control-primary" data-preview-link>Read the full save</a>
```

The home preview uses one native `<dialog>` for all cards. It copies the selected card's content, focuses Close, and returns focus to the opener when dismissed. For related content that doesn't need to block the page, use an inline disclosure instead. Never give a preview button a detail `href` or give an ordinary detail link modal behavior.

## Shared React components

**[Button](src/components/ui/button.tsx).** Use a native `Button` for in-place actions or `Button asChild` around an anchor for action-styled navigation. Don't put an anchor inside a native button. Pick the variant in this order:

- Destructive or irreversible → `destructive`, with a specific action label.
- Main action → `default` (filled ink; default prop). Use it once per surface.
- Ordinary alternative → `outline`; use `secondary` for quieter neutral fills, `ghost` inside grouped controls or dialog chrome, and `link` only for underlined styling. These are the complete variants; there is no accent-filled button.

```tsx
// Correct: the inspector's main action goes to a separate route.
<Button asChild size="lg"><a href={`/${save.slug}`}>Open dissection</a></Button>
// Incorrect: no navigation semantics or standard link affordances.
<Button onClick={() => location.assign(`/${save.slug}`)}>Open dissection</Button>
```

Use `size="icon"` for a 44px icon control, name it with `aria-label`, and add a matching tooltip as in the inspector. Text sizes (`xs`, `sm`, `default`, `lg`) adjust padding without reducing the 44px target.

**[Dialog](src/components/ui/dialog.tsx).** Use for a modal React interaction such as the topic inspector. Use `DialogContent` with `DialogTitle`, `DialogDescription`, and a visible `DialogClose` action. When opening from controlled state without a `DialogTrigger`, return focus to the initiating control via `onCloseAutoFocus`. Don't build a fixed `<div role="dialog">` that must implement its own focus trap and scroll lock.

**[Tabs](src/components/ui/tabs.tsx).** Use for switching panels in the same view. Prefer the default filled selection. Arrow keys move focus; Enter or Space selects. The Evidence wall borrows the [Fluid Tabs](https://www.fluidfunctionalism.com/docs/tabs) filled indicator, spring, and stable label widths, but uses native radios: exactly one filter controls one shared result region, and arrow keys select the next option.

**[Badge](src/components/ui/badge.tsx).** Use for short, noninteractive metadata, such as `<Badge size="compact" variant="ghost">{option.count}</Badge>` inside a filter. Use `default` for neutral labels, `secondary` or `ghost` for muted labels, `outline` when the label needs an edge, `dot` for a dot plus words, and `destructive` for a problem called out in text. `link` is an existing link-styling variant, not permission to make metadata look actionable. Don't use a badge in place of the filter button.

Use [`springs.ts`](src/components/ui/springs.ts) for React motion: `fast` for hover and selection, `moderate` for short travel, `slow` for large surfaces; use the corresponding shorter exit. [`useFluidHover`](src/components/ui/fluid-hover.tsx) supplies one highlight per group: place it in a positioned, isolated container and mark its direct interactive children with `data-fluid-item`. Don't layer a second row hover fill under it.

## Verify

Check keyboard focus, dismissal and return focus, and the OS reduced-motion preference. Compare screenshots at 390px and 1440px; also check 320px and a tablet-width view with the sidebar open. Run `npm run build` before handoff.
