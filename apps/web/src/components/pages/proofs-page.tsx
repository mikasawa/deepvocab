import {
  AB_LINE_STATS,
  AB_PROOFS,
  AB_RECORD,
  AB_SPLIT_STATS,
  abAsset,
  type AbProof,
} from '@deepvocab/core/data/ab-proofs';
import { interpolate } from '@deepvocab/core/lib/i18n';
import type { Atlas } from '@/components/layout/use-atlas';
import { assetUrl } from '@/lib/assets';
import { Page } from './page';

/** Biggest gains first. Pairs of pictures were never scored, so they stand apart. */
const SCORED = AB_PROOFS.filter(({ score }) => score).sort(
  (a, b) => (b.score?.delta ?? 0) - (a.score?.delta ?? 0),
);
const PICTURES = AB_PROOFS.filter(({ score }) => !score);

function Pairs({ app, proofs }: { app: Atlas; proofs: readonly AbProof[] }) {
  return (
    <ul className="cards screens" data-count={proofs.length}>
      {proofs.map((proof) => (
        <li key={proof.id}>
          <button type="button" onClick={() => app.showProof(proof.terms[0])}>
            <span className="pair" data-cut aria-hidden="true">
              {(['after', 'before'] as const).map((side) => (
                <img
                  key={side}
                  className={side}
                  src={assetUrl(abAsset(proof, side, 'webp'))}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              ))}
            </span>
            <b lang="en">{proof.title}</b>
            {proof.score && <span>{interpolate(app.copy.ab.score, { ...proof.score })}</span>}
          </button>
        </li>
      ))}
    </ul>
  );
}

/** The pairs worth looking at, and then every pair that was scored, the lost ones too. */
export function ProofsPage({ app }: { app: Atlas }) {
  const { ab, word } = app.copy;
  return (
    <Page app={app} name={ab.title} lead={interpolate(ab.explain, AB_LINE_STATS)}>
      <Pairs app={app} proofs={SCORED} />
      <h2>{word.proofImages}</h2>
      <Pairs app={app} proofs={PICTURES} />
      <h2>{ab.record}</h2>
      <p className="word-meaning">{interpolate(ab.recordNote, AB_SPLIT_STATS)}</p>
      <div className="record">
        {(['whole-skill', 'craft-lines'] as const).map((test) => (
          <table key={test}>
            <thead>
              <tr>
                <th>{test === 'whole-skill' ? ab.recordSkill : ab.recordLines}</th>
                <th>{ab.without}</th>
                <th>{ab.with}</th>
              </tr>
            </thead>
            <tbody>
              {AB_RECORD.filter(({ given }) => given === test).map(({ subject, before, after }) => (
                <tr key={subject}>
                  <td lang="en">{subject}</td>
                  <td>{before > after ? <b>{before}</b> : before}</td>
                  <td>{after > before ? <b>{after}</b> : after}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ))}
      </div>
    </Page>
  );
}
