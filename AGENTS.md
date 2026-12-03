## Development

Package manager: npm. Do not mix Bun, yarn, or pnpm; `package-lock.json` is the lockfile.

Commands:

- `npm install`: install dependencies
- `npm run dev`: start the Astro dev server
- `npm run lint`: lint Taste's source and the root Astro and ESLint configs
- `npm test`: run the generated-input regression tests with Node and fast-check
- `npm run test:site`: build the static site and check the sitemap, canonical metadata, and internal page links
- `npm run build`: production build and the local gate before merge
- `npm run preview`: preview the production build

See [the regression inventory](docs/regression-inventory.md) for historical fixes, coverage, and the replay command for property failures.

Lint uses the recommended JavaScript, TypeScript, Astro (including frontmatter and client scripts), React, and React Hooks presets. It reports errors and warnings without reformatting files or running a TypeScript type check. Generated `.astro/` and `dist/` output and the exact stock Fluid registry paths listed in `eslint.config.mjs` are excluded; Taste's wrappers and compatibility shims stay covered. Lint runs locally; it is not a CI step.

When starting the dev server for agent verification, use background mode when available:

```
npm run dev -- --host 127.0.0.1
```

## House style

- For Taste UI work, load the project [Fluid Functionalism skill](.agents/skills/fluid-functionalism/SKILL.md) and read [DESIGN.md](DESIGN.md) and [UI.md](UI.md). Follow Taste's local component and token rules instead of installing registry components over them.
- `docs/style/` (`ui.md`, `writing.md`, `code.md`, `git.md`) is the shared house style. Copy changes to those files across every repo; put Taste-only UI exceptions in `DESIGN.md` and other site rules in `docs/site-contract.md`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
