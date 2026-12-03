import type { ComponentPropsWithRef } from 'react';

// Fluid's registry Card imports `next/link`. Taste is a static Astro site, so
// astro.config.mjs aliases that import here: an ordinary anchor keeps every
// registry file stock and safe to re-install.
export default function Link(props: ComponentPropsWithRef<'a'>) {
  return <a {...props} />;
}
