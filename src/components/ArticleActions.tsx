import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Rendered from .astro without hydration. They live in React because Astro
// passes children to framework components as static HTML, which Button's
// asChild can't wrap.

/** A reading page's links out: the original (secondary) and its topics (tertiary). */
export function ArticleLinks({ source, topics }: { source?: string; topics: { href: string; label: string }[] }) {
  return (
    <div className="tagrow">
      {source && (
        <Button asChild variant="secondary" trailingIcon={ArrowUpRight}>
          <a href={source} target="_blank" rel="noopener">Read the original</a>
        </Button>
      )}
      {topics.map(({ href, label }) => (
        <Button key={href} asChild variant="tertiary"><a href={href}>{label}</a></Button>
      ))}
    </div>
  );
}

/** Back to the parent list, as a ghost button whose arrow lines up with the content edge. */
export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Button asChild variant="ghost" leadingIcon={ArrowLeft} className="back-link">
      <a href={href}>{label}</a>
    </Button>
  );
}
