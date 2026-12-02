import { Button } from '@/components/ui/button';

// Rendered from .astro without hydration. It lives in React because Astro
// passes children to framework components as static HTML, which Button's
// asChild can't wrap.
export default function TopicTags({ topics }: { topics: { href: string; label: string }[] }) {
  return (
    <div className="tagrow">
      {topics.map(({ href, label }) => (
        <Button key={href} asChild variant="tertiary"><a href={href}>{label}</a></Button>
      ))}
    </div>
  );
}
