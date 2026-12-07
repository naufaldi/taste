# taste: site contract

What is specific to taste.naufaldi.com. Taste's UI implementation is in [DESIGN.md](../DESIGN.md) and [UI.md](../UI.md); the shared foundation is in [docs/style/ui.md](style/ui.md).

## Audience and task

Designers, engineers and future agents who want to inspect well-made interface details. The first task is to browse the archive and understand why each save is good.

## How the shared frame applies

- Mark: `taste / naufaldi` next to the archive glyph.
- Navigation: Index, Topics, Skills, Notes, About. The sidebar also carries the domain and the external link to the source notes.
- The index is a searchable archive, not a landing page. The main pane holds the introduction, then the search and topic filter above the saves. The sidebar is navigation only and the same on every page.
- Page titles: `<Page> · taste` in the document head.

## Accent on this site

Ink blue is used sparingly for the emphasized word in the hero, selected navigation/filter state, small observation marks, selection, focus-adjacent state and link hover. Filled controls remain ink.

## Content rules

- English-first, short factual writing.
- Save cards and detail pages may reproduce colors, motion and small fragments from the referenced artifact as quoted examples. Those demo colors are content, not site UI tokens.
- Images are local thumbs or recreated demos; no stock imagery.
- Skills (`/skills/`, data in `src/data/skills.ts`) lists other people's agent skills. Summaries, commands and prompts are the authors' own words, each page links to the skill's source, and fields stay empty where the author publishes nothing.
- Internal links use normal archive navigation. External source links use `↗`.

## Production surface

- Canonical page URLs end in `/`, matching the host’s directory routes. Use those URLs in links and the sitemap; asset and discovery file URLs do not take a trailing slash.
- Social preview: `/og.png`, 1200×630, paper background, ink-blue accent.
- Discovery files: `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`. `/llms.txt` is a short reading guide for agents, not an indexing control. Keep its links current when a featured page moves.
- Icons: the sidebar’s archive mark, in the SVG and ICO favicons, the PNG Apple touch icon, and the 192px and 512px manifest icons.
