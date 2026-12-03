import type { ArchiveSave, PaletteToken, TopicLearning } from './archive-utils';
import { guidanceFor, kindLabelFor } from './archive-utils';
import { thumbSizeFor } from '@/data/thumbs';

interface ArchiveArtifactProps {
  save: ArchiveSave;
  paletteTokens: PaletteToken[];
  lessons?: TopicLearning[];
  mode?: 'card' | 'detail';
}

export default function ArchiveArtifact({ save, paletteTokens, lessons = [], mode = 'card' }: ArchiveArtifactProps) {
  const detail = mode === 'detail';

  // On the evidence wall the card already names the kind and title below the
  // frame, so a text-only save shows only what the card does not: an essay's
  // extracted rules, or no frame at all.
  if (!detail && (save.type === 'blog' || (!save.thumb && !save.palette))) {
    if (save.type !== 'blog' || !lessons.length) return null;
    return (
      <ol className="topic-artifact topic-artifact-rules">
        {lessons.slice(0, 2).map((learning) => <li key={learning.title}>{learning.title}</li>)}
      </ol>
    );
  }

  if (save.type === 'blog') {
    return (
      <div className={`topic-artifact topic-artifact-essay${detail ? ' topic-artifact-detail' : ''}`}>
        <span>{save.hasSkill ? 'Essay · skill source' : 'Essay'}</span>
        {lessons.length ? (
          <>
            <b>Rules extracted</b>
            <ol>
              {lessons.slice(0, detail ? 4 : 2).map((learning) => <li key={learning.title}>{learning.title}</li>)}
            </ol>
          </>
        ) : (
          <>
            <b>{save.title}</b>
            <p>{detail ? guidanceFor(save).steal : save.why}</p>
          </>
        )}
      </div>
    );
  }

  if (save.palette) {
    return (
      <div className={`topic-artifact topic-artifact-palette${detail ? ' topic-artifact-detail' : ''}`} aria-hidden="true">
        {paletteTokens.map(({ token, color, share }) => (
          <i key={token} style={{ background: color, flexGrow: Math.max(share, 1) }} />
        ))}
      </div>
    );
  }

  if (!save.thumb) {
    return (
      <div className={`topic-artifact topic-artifact-empty${detail ? ' topic-artifact-detail' : ''}`}>
        <span>{kindLabelFor(save)}</span>
        <b>{save.title}</b>
      </div>
    );
  }

  const [width, height] = thumbSizeFor(save.thumb);

  return (
    <img
      className={`topic-artifact topic-artifact-image${detail ? ' topic-artifact-detail' : ''}`}
      src={save.thumb}
      alt=""
      loading="lazy"
      decoding="async"
      width={width}
      height={height}
    />
  );
}
