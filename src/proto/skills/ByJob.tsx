import { useState } from 'react';
import { Card, CardContent, CardDescription, CardGroup, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsItem, TabsPanel } from '@/components/ui/tabs';
import { CodeBlock } from '@/components/ui/code-block';
import { JOB, JOBS, PACK, SKILL, SKILLS, nameOf, type Skill } from './data';
import { SourceLinks, useScrollSpy, type ViewProps } from './shared';

// Direction 3 · By job. Organized by the moment you are in, not by author: Fluid Tabs pick the job,
// a CardGroup lists the skills for it across all four packs. A skill page is a short guide:
// when to reach for it, three steps (install, ask, follow up), and neighbours for the same job.

function SkillCards({ skills, to }: ViewProps & { skills: Skill[] }) {
  return (
    <CardGroup separated border="outlined" className="sk-grid">
      {skills.map((s) => (
        <Card key={s.slug} href={to(s.slug)} label={nameOf(s)}>
          <CardHeader>
            <CardDescription>{PACK[s.pack].name}</CardDescription>
            <CardTitle>{nameOf(s)}</CardTitle>
          </CardHeader>
          <CardContent><p className="bj-summary">{s.summary}</p></CardContent>
        </Card>
      ))}
    </CardGroup>
  );
}

export function IndexPage({ to }: ViewProps) {
  const [tab, setTab] = useState(0);
  const job = JOBS[tab];
  const skills = SKILLS.filter((s) => s.job === job.id);
  return (
    <div className="sk-wide">
      <div className="hero">
        <h1>Skills</h1>
        <p className="lede">Agent skills for better interfaces, sorted by what you are doing right now. Pick the moment; the skill follows.</p>
      </div>
      <div className="bj-tabs">
        <Tabs selectedIndex={tab} onSelect={setTab} idPrefix="bj">
          {JOBS.map((j, i) => <TabsItem key={j.id} index={i} label={j.name} />)}
        </Tabs>
      </div>
      <TabsPanel index={tab} selectedIndex={tab} idPrefix="bj">
        <div className="archive-heading bj-head">
          <h2>{job.name}</h2>
          <p>{skills.length} skills</p>
        </div>
        <p className="bj-blurb">{job.blurb}</p>
        <SkillCards skills={skills} to={to} />
      </TabsPanel>
    </div>
  );
}

export function SkillPage({ skill, to }: ViewProps & { skill: Skill }) {
  useScrollSpy();
  const pack = PACK[skill.pack];
  const job = JOB[skill.job];
  const neighbours = (skill.pairs?.map((p) => SKILL[p]).filter(Boolean) ?? SKILLS.filter((s) => s.job === skill.job && s.slug !== skill.slug)).slice(0, 4);
  const ask = skill.prompts?.[0] ?? skill.commands?.[0]?.cmd ?? skill.invoke;
  return (
    <div className="page4">
      <article>
        <div className="dhead">
          <span className="type-label">{job.name} · {pack.name}</span>
          <h1>{nameOf(skill)}</h1>
          <p>{skill.summary}</p>
          <SourceLinks skill={skill} />
        </div>
        <section className="sec4" id="sk-when">
          <h2>Reach for it when</h2>
          <p>{skill.when ?? job.blurb}</p>
          {skill.does && <ul className="take bj-take">{skill.does.map((d) => <li key={d}><p>{d}</p></li>)}</ul>}
        </section>
        <section className="sec4" id="sk-steps">
          <h2>Use it</h2>
          <ol className="bj-steps">
            <li>
              <b>Install</b>
              <CodeBlock code={skill.install} language="bash" />
            </li>
            {ask && (
              <li>
                <b>Ask</b>
                <CodeBlock code={ask} hideHeader wrap />
                {skill.prompts && skill.prompts.length > 1 && (
                  <details className="bj-more">
                    <summary>{skill.prompts.length - 1} more prompts</summary>
                    {skill.prompts.slice(1).map((p) => <CodeBlock key={p} code={p} hideHeader wrap />)}
                  </details>
                )}
              </li>
            )}
            <li>
              <b>Read the source</b>
              <p className="mute">The full instructions, updates and issues live on <a className="ul" href={skill.source} target="_blank" rel="noopener">{new URL(skill.source).host} ↗</a>.</p>
            </li>
          </ol>
          {skill.commands && (
            <ul className="great bj-cmds">{skill.commands.map((c) => <li key={c.cmd}><b><code>{c.cmd}</code></b><span>{c.what}</span></li>)}</ul>
          )}
        </section>
        {neighbours.length > 0 && (
          <section className="sec4" id="sk-next">
            <h2>{skill.pairs ? 'Pairs with' : `More for ${job.name.toLowerCase()}`}</h2>
            <SkillCards skills={neighbours} to={to} />
          </section>
        )}
      </article>
      <nav className="toc" aria-labelledby="toc-title">
        <p className="toc-title" id="toc-title">On this page</p>
        <a href="#sk-when">Reach for it when</a>
        <a href="#sk-steps">Use it</a>
        {neighbours.length > 0 && <a href="#sk-next">{skill.pairs ? 'Pairs with' : 'More'}</a>}
      </nav>
    </div>
  );
}
