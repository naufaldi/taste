# Taste design system

Taste uses **Fluid Functionalism** for interaction and workspace layout. It still looks like a public notebook: warm-neutral paper, near-black reading ink, and ink blue only for small marks and emphasis. The saved artifacts supply the visual variety; the archive chrome stays quiet.

- [UI.md](UI.md) is the implementation guide. Use the roles and components it names.
- The [project Fluid Functionalism skill](.agents/skills/fluid-functionalism/SKILL.md) explains the motion and component patterns. Taste adapts them to Astro and its existing Radix React islands; the guide is not a mandate to replace local code with the shadcn registry.
- [Shared UI style](docs/style/ui.md) supplies the palette, contrast and accessibility foundation. [Site contract](docs/site-contract.md) owns product and content rules.

## Taste exceptions to the shared UI style

- **2026-12-02 · Workspace frame.** Use the shared sidebar and inset content pane in place of the horizontal header and footer. Index shows a row-major grid with matched cover ratios, not masonry. Below 768px the sidebar is an in-flow disclosure, not a modal drawer; it does not trap focus or cover the archive.
- **2026-12-02 · Active states and motion.** Primary navigation and Evidence wall filters use Fluid's filled selection pattern, tinted with Taste's ink blue, not an underline. Keep selection, the traveling mouse-hover fill, and the keyboard focus ring distinct. Reserve label width before lifting weight on selection. Use short Fluid motion tiers for feedback and longer tiers for overlays; reduced motion removes travel and scales. Do not add page-entry animation to reading content.
- **2026-12-02 · Shape and controls.** Keep controls at 4px corners and artifact frames square. Use 12px corners for modal panels to distinguish them from in-flow cards. Labeled toolbar and preview controls can use 14px text with a 44px hit area; search input stays 16px.
- **2026-12-02 · Typography.** Plus Jakarta Sans is Taste's chosen face for headings, reading, and controls after comparing it with Inter, Instrument Sans, IBM Plex Sans, Hanken Grotesk, and Bricolage Grotesque. It gives the notebook a warmer voice than Inter without compromising the compact UI. Keep Fluid's 400 / 550 / 700 hierarchy and reserve space for heavier labels: Jakarta has no optical-size axis. Keep reading copy at 16px, use 20px section headings, and reserve Source Code Pro for code and numeric metadata. Avoid uppercase, manual tracking, and redundant labels above headings. The index hero's single blue word is an editorial exception.
- **2026-12-02 · Browser and install icons.** Reuse the sidebar’s paper-on-ink archive mark so Taste is recognizable outside the site. Thicken the glyph enough to read at 16px.

## Quoted artifacts

Reproduce the studied interface inside the artifact, even when it uses other colors or corners. Use Taste roles on the controls and frame around it. The Linear dark demo intentionally preserves the low-contrast text it critiques; the explanation stays high contrast. Use `object-fit: contain` on index thumbnails so the archive's uniform cover does not crop the work being studied.
