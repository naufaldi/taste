import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tooltip, TooltipGroup } from '@/components/ui/tooltip';
import { CodeBlock } from '@/components/ui/code-block';
import { PACK, PACKS, SKILL, SKILLS, nameOf, type Skill } from './data';
import { SourceLinks, useScrollSpy, type ViewProps } from './shared';

// Direction 2 · Command sheet. Modeled on transitions.dev/skill.html: the command is the content.
// The index is a searchable reference where every row copies its install line; a skill page leads
// with Installation, then Commands and Try it, each one a copyable block.

function CopyInstall({ skill }: { skill: Skill }) {
  const [done, setDone] = useState(false);
  const label = done ? 'Copied' : `Copy install command for ${nameOf(skill)}`;
  return (
    <Tooltip content={done ? 'Copied' : 'Copy install command'} side="left">
      <Button
        variant="ghost"
        size="icon"
        aria-label={label}
        onClick={() => {
          navigator.clipboard?.writeText(skill.install).catch(() => {});
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        }}
      >
        {done ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
      </Button>
    </Tooltip>
  );
}

export function IndexPage({ to }: ViewProps) {
  const [q, setQ] = useState('');
  const needle = q.trim().toLowerCase();
  const hit = (s: Skill) => !needle || `${s.slug} ${s.title ?? ''} ${s.summary} ${PACK[s.pack].name}`.toLowerCase().includes(needle);
  const shown = SKILLS.filter(hit);
  return (
    <div className="sk-wide">
      <div className="hero">
        <h1>Skills</h1>
        <p className="lede">Agent skills for better interfaces, from four packs. Copy a command into your terminal, or paste it to your coding agent and it runs it for you.</p>
      </div>
      <div className="sh-tools">
        <Input type="search" placeholder="Search skills" aria-label="Search skills" value={q} onChange={(e) => setQ(e.target.value)} />
        <span className="mono mute" aria-live="polite">{shown.length} of {SKILLS.length}</span>
      </div>
      <TooltipGroup>
        {PACKS.map((pack) => {
          const rows = shown.filter((s) => s.pack === pack.id);
          if (!rows.length) return null;
          return (
            <section key={pack.id} className="sh-pack" aria-labelledby={`sh-${pack.id}`}>
              <h2 id={`sh-${pack.id}`}>{pack.name} <span className="mute">by {pack.author}</span></h2>
              <CodeBlock code={pack.install} title="Install the whole pack" language="bash" />
              <ul className="sh-rows">
                {rows.map((s) => (
                  <li key={s.slug}>
                    <a href={to(s.slug)}>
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
        <div className="archive-empty">
          <h3>No skills match “{q}”</h3>
          <p>Try a job instead of a name, such as motion, review or accessibility.</p>
          <Button variant="tertiary" onClick={() => setQ('')}>Clear search</Button>
        </div>
      )}
    </div>
  );
}

export function SkillPage({ skill, to }: ViewProps & { skill: Skill }) {
  useScrollSpy();
  const pack = PACK[skill.pack];
  const rail = [
    ['install', 'Installation'],
    skill.commands && ['commands', 'Commands'],
    skill.prompts && ['try', 'Try it'],
    skill.does && ['does', 'What it does'],
    skill.pairs && ['pairs', 'Pairs with'],
  ].filter((r): r is string[] => !!r);
  return (
    <div className="page4">
      <article>
        <div className="dhead">
          <span className="type-label">{pack.name} · {pack.author}</span>
          <h1>{nameOf(skill)}</h1>
          <p>{skill.summary}</p>
          <SourceLinks skill={skill} />
        </div>
        <section className="sec4" id="sk-install">
          <h2>Installation</h2>
          <p>Run it at your project’s root, or paste it to your coding agent.</p>
          <div className="sh-blocks">
            <CodeBlock code={skill.install} title="This skill" language="bash" />
            {skill.install !== pack.install && <CodeBlock code={pack.install} title={`Whole ${pack.name} pack`} language="bash" />}
          </div>
          {skill.invoke && !skill.commands && <p className="sk-note">Invoke it with <code>{skill.invoke}</code>.</p>}
        </section>
        {skill.commands && (
          <section className="sec4" id="sk-commands">
            <h2>Commands</h2>
            <p>Type them to your agent, or say it in plain words.</p>
            <div className="sh-blocks">
              {skill.commands.map((c) => (
                <div key={c.cmd} className="sh-cmd">
                  <CodeBlock code={c.cmd} hideHeader />
                  <p>{c.what}</p>
                </div>
              ))}
            </div>
          </section>
        )}
        {skill.prompts && (
          <section className="sec4" id="sk-try">
            <h2>Try it</h2>
            <div className="sh-blocks">
              {skill.prompts.map((p) => <CodeBlock key={p} code={p} hideHeader wrap />)}
            </div>
            {skill.when && <p className="sk-note">{skill.when}</p>}
          </section>
        )}
        {skill.does && (
          <section className="sec4" id="sk-does">
            <h2>What it does</h2>
            <ul className="great">{skill.does.map((d) => <li key={d}><span>{d}</span></li>)}</ul>
          </section>
        )}
        {skill.pairs && (
          <section className="sec4" id="sk-pairs">
            <h2>Pairs with</h2>
            <ul className="sh-rows">
              {skill.pairs.map((p) => SKILL[p] && (
                <li key={p}><a href={to(p)}><code>{SKILL[p].invoke ?? p}</code><span>{SKILL[p].summary}</span></a></li>
              ))}
            </ul>
          </section>
        )}
      </article>
      <nav className="toc" aria-labelledby="toc-title">
        <p className="toc-title" id="toc-title">On this page</p>
        {rail.map(([id, t]) => <a key={id} href={`#sk-${id}`}>{t}</a>)}
      </nav>
    </div>
  );
}
