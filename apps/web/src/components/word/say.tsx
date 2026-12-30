import type { Ref } from 'react';
import { getTermPresentation } from '@deepvocab/core/data/presentation';
import { CopyButton } from '@/components/layout/actions';
import { imagePromptOf, splitTrigger } from '@/components/layout/term-meta';
import type { Atlas } from '@/components/layout/use-atlas';
import { firstWords } from './room';

interface SayProps {
  app: Atlas;
  /** Where the specimen says what can be done with it. */
  caption: Ref<HTMLSpanElement>;
  how: boolean;
  setHow: (open: boolean) => void;
}

/** The line to give to an AI, with the word underlined, and what can be done with it. */
export function Say({ app, caption, how, setHow }: SayProps) {
  const { term, copy } = app;
  const image = imagePromptOf(term);
  // A word about pictures shows the line for an image model, any other the line for code.
  const picture =
    image !== undefined &&
    (getTermPresentation(term).kind === '3d' || term.domainId === 'graphics');
  const text = picture ? image : term.promptFragment;
  const other = picture ? term.promptFragment : image;
  const parts = splitTrigger(term, text);
  const first = firstWords(term.specimenId, copy.scene);
  const inPack = app.ids.includes(term.id);
  return (
    <>
      <p className="prompt">
        {parts ? (
          <>
            {parts[0]}
            <mark>{parts[1]}</mark>
            {parts[2]}
          </>
        ) : (
          text
        )}
      </p>
      <div className="under">
        <p className="now">
          {/* First, so that it stays put whatever the specimen says and whenever it says it. */}
          <button type="button" aria-expanded={how} onClick={() => setHow(!how)}>
            {copy.word.how}
          </button>
          {app.stageView === 'ab' ? (
            <button type="button" onClick={() => app.setStageView('live')}>
              {copy.word.live}
            </button>
          ) : (
            <>
              <span className="now-says" ref={caption} />
              {first && <span className="now-first">{first}</span>}
            </>
          )}
        </p>
        <div className="acts">
          <CopyButton app={app} text={text} main label={copy.word.copy} done={copy.word.copied} />
          {other && other !== text && (
            <CopyButton
              app={app}
              text={other}
              label={picture ? copy.word.copyCode : copy.word.copyImage}
              done={copy.word.copied}
            />
          )}
          <button
            type="button"
            className="btn"
            aria-pressed={inPack}
            onClick={() => app.toggle(term.id)}
          >
            {inPack ? copy.word.inPack : copy.word.addPack}
          </button>
        </div>
      </div>
    </>
  );
}
