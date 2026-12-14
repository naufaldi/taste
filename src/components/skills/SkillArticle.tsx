import { ArrowUpRight } from 'lucide-react';
import { FluidProvider } from '@/lib/fluid-provider';
import { Button } from '@/components/ui/button';
import { CodeBlock } from '@/components/ui/code-block';
import { PACK, SKILL, type Skill } from '../../data/skills';

/** The sections a skill page shows, in order; the page's "On this page" rail reads the same list. */
export function sectionsOf(skill: Skill) {
  return [
    ['install', 'Installation'],
    skill.commands && ['commands', 'Commands'],
    skill.prompts && ['try', 'Try it'],
    (skill.does || (skill.when && !skill.prompts)) && ['does', 'What it does'],
    skill.pairs && ['pairs', 'Pairs with'],
  ].filter((s): s is [string, string] => !!s);
}

/** The links out, rendered without hydration: the skill's own page and, when that is elsewhere, the pack's repository. */
export function SkillLinks({ skill }: { skill: Skill }) {
  const pack = PACK[skill.pack];
  return (
    <div className="tagrow">
      <Button asChild variant="secondary" trailingIcon={ArrowUpRight}>
        <a href={skill.source} target="_blank" rel="noopener">Open on {new URL(skill.source).host.replace(/^www\./, '')}</a>
      </Button>
      {pack.repo && !skill.source.startsWith(pack.repo) && (
        <Button asChild variant="tertiary" trailingIcon={ArrowUpRight}>
          <a href={pack.repo} target="_blank" rel="noopener">GitHub</a>
        </Button>
      )}
    </div>
  );
}

/** A skill page's sections. Commands come first and every one is a copyable block, as on transitions.dev. */
export default function SkillArticle({ skill }: { skill: Skill }) {
  const pack = PACK[skill.pack];
  return (
    <FluidProvider>
      <section className="sec4" id="sec-install">
        <h2>Installation</h2>
        <p>{skill.installNote ?? 'Run it at your project’s root, or paste it to your coding agent and it runs it for you.'}</p>
        <div className="skill-blocks">
          <CodeBlock code={skill.install} title="This skill" language="bash" wrap />
          {pack.install && skill.install !== pack.install && <CodeBlock code={pack.install} title={`The whole ${pack.name} pack`} language="bash" />}
        </div>
        {skill.invoke && !skill.commands && <p className="skill-note">Then invoke it with <code>{skill.invoke}</code>.</p>}
      </section>
      {skill.commands && (
        <section className="sec4" id="sec-commands">
          <h2>Commands</h2>
          <p>Type them to your agent, or say it in plain words.</p>
          <div className="skill-blocks">
            {skill.commands.map((c) => (
              <div key={c.cmd} className="skill-cmd">
                <CodeBlock code={c.cmd} hideHeader />
                <p>{c.what}</p>
              </div>
            ))}
          </div>
        </section>
      )}
      {skill.prompts && (
        <section className="sec4" id="sec-try">
          <h2>Try it</h2>
          <div className="skill-blocks">
            {skill.prompts.map((p) => <CodeBlock key={p} code={p} hideHeader wrap />)}
          </div>
          {skill.when && <p className="skill-note">{skill.when}</p>}
        </section>
      )}
      {(skill.does || (skill.when && !skill.prompts)) && (
        <section className="sec4" id="sec-does">
          <h2>What it does</h2>
          {skill.does && <ul className="great">{skill.does.map((d) => <li key={d}><span>{d}</span></li>)}</ul>}
          {skill.when && !skill.prompts && <p className="skill-note">{skill.when}</p>}
        </section>
      )}
      {skill.pairs && (
        <section className="sec4" id="sec-pairs">
          <h2>Pairs with</h2>
          <ul className="skill-rows">
            {skill.pairs.map((p) => (
              <li key={p}><a href={`/skills/${p}/`}><code>{SKILL[p].invoke ?? p}</code><span>{SKILL[p].summary}</span></a></li>
            ))}
          </ul>
        </section>
      )}
    </FluidProvider>
  );
}
