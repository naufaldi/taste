import { useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { FluidProvider } from '@/lib/fluid-provider';
import { Button } from '@/components/ui/button';
import { SearchInput } from '@/components/SearchInput';
import { useFlipList } from '@/lib/use-flip-list';
import { Tooltip, TooltipGroup } from '@/components/ui/tooltip';
import { CodeBlock } from '@/components/ui/code-block';
import { PACK, PACKS, SKILLS, nameOf, type Skill } from '../../data/skills';

function CopyInstall({ skill }: { skill: Skill }) {
  const [copied, setCopied] = useState(false);
  return (
    <Tooltip content={copied ? 'Copied' : 'Copy install command'} side="left">
      <Button
        variant="ghost"
        size="icon"
        aria-label={copied ? 'Copied' : `Copy install command for ${nameOf(skill)}`}
        onClick={() => {
          navigator.clipboard?.writeText(skill.install).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }, () => {});
        }}
      >
        {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
      </Button>
    </Tooltip>
  );
}

/** The Skills index: one searchable sheet of commands, grouped by pack. */
export default function SkillIndex() {
  const [query, setQuery] = useState('');
  const frameRef = useRef<HTMLDivElement>(null);
  const capture = useFlipList(frameRef);
  const search = (next: string) => {
    capture();
    setQuery(next);
  };
  const needle = query.trim().toLowerCase();
  const shown = SKILLS.filter((s) => !needle || `${s.slug} ${s.title ?? ''} ${s.summary} ${PACK[s.pack].name}`.toLowerCase().includes(needle));
  return (
    <FluidProvider>
      <div className="skill-search">
        <SearchInput enterKeyHint="search" placeholder="Search skills" aria-label="Search skills" value={query} onValueChange={search} />
        <span className="mono mute" aria-live="polite">{shown.length} of {SKILLS.length}</span>
      </div>
      <div ref={frameRef} className="flip-frame">
      <TooltipGroup>
        {PACKS.map((pack) => {
          const rows = shown.filter((s) => s.pack === pack.id);
          if (!rows.length) return null;
          return (
            <section key={pack.id} data-flip-key={`pack-${pack.id}`} className="skill-pack" aria-labelledby={`pack-${pack.id}`}>
              <h2 id={`pack-${pack.id}`}>{pack.name} <span className="mute">by {pack.author}</span></h2>
              {pack.install && <CodeBlock code={pack.install} title="Install the whole pack" language="bash" />}
              <ul className="skill-rows">
                {rows.map((s) => (
                  <li key={s.slug} data-flip-key={s.slug}>
                    <a href={`/skills/${s.slug}/`}>
                      <code>{s.invoke ?? s.slug}</code>
                      <span>{s.summary}</span>
                    </a>
                    <CopyInstall skill={s} />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </TooltipGroup>
      {!shown.length && (
        <div className="archive-empty" data-flip-key="empty">
          <h3>No skills match “{query}”</h3>
          <p>Try what you want to do instead of a name, such as motion, review or accessibility.</p>
          <Button variant="tertiary" onClick={() => search('')}>Clear search</Button>
        </div>
      )}
      </div>
    </FluidProvider>
  );
}
