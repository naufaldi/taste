## Development

Package manager: npm. Do not mix Bun, yarn, or pnpm; `package-lock.json` is the lockfile.

Commands:

- `npm install`: install dependencies
- `npm run dev`: start the Astro dev server
- `npm run build`: production build and the local gate before merge
- `npm run preview`: preview the production build

When starting the dev server for agent verification, use background mode when available:

```
npm run dev -- --host 127.0.0.1
```

## House style

`docs/style/` (`ui.md`, `writing.md`, `code.md`, `git.md`) is the shared house style. Copy changes to those files across every repo; site-only rules go in `docs/site-contract.md` and implementation decisions in `design.md`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
