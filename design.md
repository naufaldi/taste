# taste design notes

`taste` keeps the shared house foundation from `docs/style/ui.md` and uses an archive/editorial composition rather than the naufaldi.com collection collage. Where this file disagrees with `docs/style/ui.md`, the shared file wins unless a dated exception below says otherwise.

## Token mapping

- Neutral paper values map directly to `--color-paper-*` and role tokens in `src/styles/global.css`.
- `--paper`, `--ink`, `--mute2`, `--line`, `--card-bg` and `--pen` are compatibility aliases for existing taste selectors. New code should use the shared role tokens directly.
- Fonts are self-hosted from `public/fonts`: Archivo Black is available for true display/page-title moments, Manrope is the body, UI and reading-heading family, and Source Code Pro is the mono/technical label family. The current archive headlines use Manrope 750-800 because they are reading headings, not oversized display type.

## Composition

- The index is a masonry-like archive of saved artifacts, filtered by topic rows.
- Topic pages use wide rows with artifact strips.
- Detail pages use a sticky table of contents plus a narrow dissection column.
- Interactive demos are quoted artifacts. Their internal example colors may reproduce the studied interface, but their controls and containers use site tokens. The Linear dark demo intentionally preserves its low-contrast muted example because the quoted lesson is that it is too dim for reading; explanatory prose outside the artifact remains high contrast.

## Decisions

- 2026-12-01, shared style adoption. Copied `docs/style/ui.md`, `writing.md`, `code.md` and `git.md` byte-for-byte from `personal-web-2025` at commit `8bc0836`. Site-specific application lives in `docs/site-contract.md`; implementation notes live here.
- 2026-12-01, decision: no editorial serif exception. Archivo Black supplies the display voice so `taste` and `naufaldi.com` share one house typography foundation.

## Known gaps

- The visual design of individual demos still contains artifact-specific rounded shapes or colors when they quote the referenced interface.
- Some editorial thumbnails are faithful artifact crops with large internal whitespace; changing their composition is a content/art-direction decision, not a production blocker.
