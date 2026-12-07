import { useEffect } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PACK, type Skill } from './data';

export interface ViewProps {
  /** Builds a prototype link that keeps the chosen variant. */
  to: (slug?: string) => string;
}

/** Marks the rail link of the section being read, like the save page's scroll spy. */
export function useScrollSpy() {
  useEffect(() => {
    const toc = [...document.querySelectorAll<HTMLAnchorElement>('.sk-stage .toc a[href^="#"]')];
    const secs = toc.map((a) => document.getElementById(a.hash.slice(1))).filter((el): el is HTMLElement => !!el);
    const spy = () => {
      let cur = 0;
      secs.forEach((s, j) => {
        if (s.getBoundingClientRect().top < 140) cur = j;
      });
      if (scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 2) cur = secs.length - 1;
      toc.forEach((a, j) => a.classList.toggle('on', j === cur));
    };
    addEventListener('scroll', spy, { passive: true });
    spy();
    return () => removeEventListener('scroll', spy);
  }, []);
}

/** The real links out: the skill's own page and, when it differs, the pack's repository. */
export function SourceLinks({ skill }: { skill: Skill }) {
  const pack = PACK[skill.pack];
  const host = new URL(skill.source).host.replace(/^www\./, '');
  return (
    <div className="tagrow">
      <Button asChild variant="secondary" trailingIcon={ArrowUpRight}>
        <a href={skill.source} target="_blank" rel="noopener">Open on {host}</a>
      </Button>
      {!skill.source.startsWith(pack.repo) && (
        <Button asChild variant="tertiary" trailingIcon={ArrowUpRight}>
          <a href={pack.repo} target="_blank" rel="noopener">GitHub</a>
        </Button>
      )}
    </div>
  );
}
