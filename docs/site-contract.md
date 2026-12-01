# taste: site contract

What is specific to taste.naufaldi.com. The shared look is in [docs/style/ui.md](style/ui.md). Site implementation decisions are in [design.md](../design.md).

## Audience and task

Designers, engineers and future agents who want to inspect well-made interface details. The first task is to browse the archive and understand why each save is good.

## How the shared frame applies

- Mark: `taste / naufaldi`, text-only.
- Navigation: Index, Topics, Notes, About. This matches the shared four-item limit.
- Index order: hero, topic filters, save archive, footer. This is an archive index, not a product landing page.
- Footer: `taste.naufaldi.com` on the left; one external link to the source notes on the right.
- Page titles: `<Page> · taste` in the document head.

## Accent on this site

Ink blue is used sparingly for the emphasized word in the hero, selected navigation/filter state, small observation marks, selection, focus-adjacent state and link hover. Filled controls remain ink.

## Content rules

- English-first, short factual writing.
- Save cards and detail pages may reproduce colors, motion and small fragments from the referenced artifact as quoted examples. Those demo colors are content, not site UI tokens.
- Images are local thumbs or recreated demos; no stock imagery.
- Internal links use normal archive navigation. External source links use `↗`.

## Production surface

- Social preview: `/og.png`, 1200×630, paper background, ink-blue accent.
- Discovery files: `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`, `/llms.txt`.
- Icons: SVG favicon, PNG Apple touch icon, 192px and 512px manifest icons.
