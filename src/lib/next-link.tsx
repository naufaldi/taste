import { forwardRef, type AnchorHTMLAttributes } from 'react';

// Fluid's registry Card imports `next/link`. Taste is a static Astro site, so
// astro.config.mjs aliases that import here: an ordinary anchor keeps every
// registry file stock and safe to re-install.
const Link = forwardRef<HTMLAnchorElement, AnchorHTMLAttributes<HTMLAnchorElement>>((props, ref) => <a ref={ref} {...props} />);
Link.displayName = 'Link';

export default Link;
