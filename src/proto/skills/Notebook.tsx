import { CodeBlock } from '@/components/ui/code-block';
import { PACK, PACKS, SKILL, SKILLS, isDetailed, nameOf, type Skill } from './data';
import { SourceLinks, useScrollSpy, type ViewProps } from './shared';

// Direction 1 · Notebook. Reads like the rest of Taste: the index is the Topics page's hairline rows,
// grouped by pack; a skill page is a save page (numbered sections, claim rows, "On this page" rail).

export function IndexPage({ to }: ViewProps) {
  return (
    <div className="sk-wide">
      <div className="hero">
        <h1>Skills</h1>
        <p className="lede">Agent skills I use to keep AI-built interfaces from looking generated. Each page says what the skill does, how to install it, and what to ask it.</p>
      </div>
      {PACKS.map((pack) => {
        const skills = SKILLS.filter((s) => s.pack === pack.id);
        return (
          <section key={pack.id} className="nb-pack" aria-labelledby={`nb-${pack.id}`}>
            <div className="nb-pack-head">
              <h2 id={`nb-${pack.id}`}>{pack.name}</h2>
              <span className="mono mute">{skills.length} skills · {pack.author}</span>
            </div>
            <p className="nb-pack-blurb">{pack.blurb}</p>
            <ol className="nb-rows">
              {skills.map((s, i) => (
                <li key={s.slug}>
                  <span className="n">{String(i + 1).padStart(2, '0')}</span>
                  <a href={to(s.slug)}><b>{nameOf(s)}</b></a>
                  <p>{s.summary}</p>
                  {isDetailed(s) && <small>Full page</small>}
                </li>
              ))}
            </ol>
          </section>
        );
      })}
    </div>
  );
}

export function SkillPage({ skill, to }: ViewProps & { skill: Skill }) {
  useScrollSpy();
  const pack = PACK[skill.pack];
  const sections = [
    skill.does && { id: 'does', title: 'What it does', body: <ul className="great">{skill.does.map((d) => <li key={d}><span>{d}</span></li>)}</ul> },
    { id: 'install', title: 'Install', body: (
      <>
        <CodeBlock code={skill.install} language="bash" />
        {skill.invoke && <p className="sk-note">Then invoke it with <code>{skill.invoke}</code>.</p>}
      </>
    ) },
    skill.commands && { id: 'commands', title: 'Commands', body: (
      <ul className="great">{skill.commands.map((c) => <li key={c.cmd}><b><code>{c.cmd}</code></b><span>{c.what}</span></li>)}</ul>
    ) },
    skill.prompts && { id: 'prompts', title: 'Example prompts', body: (
      <div className="sk-prompts">{skill.prompts.map((p) => <CodeBlock key={p} code={p} hideHeader wrap />)}</div>
    ) },
    (skill.when || skill.changed) && { id: 'when', title: 'When to use it', body: (
      <>
        {skill.when && <p>{skill.when}</p>}
        {skill.changed && <p>{skill.changed}</p>}
      </>
    ) },
    skill.pairs && { id: 'pairs', title: 'Pairs with', body: (
      <ul className="great">{skill.pairs.map((p) => SKILL[p] && <li key={p}><a href={to(p)}><b>{nameOf(SKILL[p])}</b></a><span>{SKILL[p].summary}</span></li>)}</ul>
    ) },
  ].filter((s): s is { id: string; title: string; body: React.JSX.Element } => !!s);

  return (
    <div className="page4">
      <article>
        <div className="dhead">
          <span className="type-label">{pack.name} · {pack.author}</span>
          <h1>{nameOf(skill)}</h1>
          <p>{skill.summary}</p>
          <SourceLinks skill={skill} />
        </div>
        {sections.map((s, j) => (
          <section key={s.id} className="sec4" id={`sk-${s.id}`}>
            <h2><span className="n">{String(j + 1).padStart(2, '0')}</span>{s.title}</h2>
            {s.body}
          </section>
        ))}
        {!isDetailed(skill) && <p className="sk-note sk-gap">The author publishes a one-line summary for this skill. Its full instructions are on the source page.</p>}
      </article>
      <nav className="toc" aria-labelledby="toc-title">
        <p className="toc-title" id="toc-title">On this page</p>
        {sections.map((s, j) => (
          <a key={s.id} href={`#sk-${s.id}`}><span className="n">{String(j + 1).padStart(2, '0')}</span>{s.title}</a>
        ))}
      </nav>
    </div>
  );
}
