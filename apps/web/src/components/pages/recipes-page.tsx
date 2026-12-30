import { useState } from 'react';
import { TERM_BY_ID } from '@deepvocab/core/data/domains';
import { GUIDED_PATHS } from '@deepvocab/core/data/paths';
import { SPECIMEN_BY_ID } from '@deepvocab/core/data/specimens';
import { tPath } from '@deepvocab/core/i18n/types';
import {
  ROUTE_PROMPT_BUDGET,
  formatRouteCodingBrief,
  formatVisualPrompt,
} from '@deepvocab/core/lib/prompt-pack';
import { routeCoreTermIds } from '@deepvocab/core/lib/shared';
import type { GuidedPath } from '@deepvocab/core/types';
import { CopyButton } from '@/components/layout/actions';
import { resolveTerms } from '@/components/layout/term-meta';
import type { Atlas } from '@/components/layout/use-atlas';
import { assetUrl } from '@/lib/assets';
import { isPlainClick } from '@/lib/plain-click';
import { buildShareUrl, shareAddress } from '@/lib/url-state';
import { Page } from './page';
import { Pair, WordCards } from './word-cards';

/** A complaint that takes several words, and the picture that shows the cure. */
export function RecipesPage({ app }: { app: Atlas }) {
  const { copy, pack } = app;
  return (
    <Page app={app} name={copy.routes.title} lead={copy.routes.lead}>
      <ul className="cards" data-count={GUIDED_PATHS.length}>
        {GUIDED_PATHS.map((raw) => {
          const route = tPath(raw, pack);
          const cover = TERM_BY_ID.get(
            (raw.coverSpecimenId && SPECIMEN_BY_ID.get(raw.coverSpecimenId)?.termId) ?? '',
          );
          return (
            <li key={route.id}>
              <a
                href={assetUrl(shareAddress({ ...app.carry, path: route.id }))}
                onClick={(event) => {
                  if (!isPlainClick(event)) return;
                  event.preventDefault();
                  app.open({ kind: 'routes', id: route.id });
                }}
              >
                {cover && <Pair app={app} term={cover} />}
                <b>{route.title}</b>
                <span>{route.symptom ?? route.subtitle}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </Page>
  );
}

/** One recipe: its words in order, and one prompt that uses them all. */
export function RecipePage({ app, route: raw }: { app: Atlas; route: GuidedPath }) {
  const { locale, copy, pack, ids } = app;
  const route = tPath(raw, pack);
  const [how, setHow] = useState(false);
  const [, max] = ROUTE_PROMPT_BUDGET;
  const core = resolveTerms(routeCoreTermIds(route, max));
  const share = buildShareUrl({ path: route.id, lang: locale !== 'en' ? locale : undefined });
  const brief = formatRouteCodingBrief(raw, core, locale, { shareUrl: share, pack });
  const image = raw.imagePrompt ? formatVisualPrompt(core, locale, { route: raw, pack }) : '';
  const packed = core.every(({ id }) => ids.includes(id));
  const nested = app.stack.at(-2)?.kind === 'routes';
  return (
    <Page
      app={app}
      name={route.title}
      lead={route.symptom ?? route.subtitle}
      up={{
        label: copy.routes.back,
        go: nested ? app.back : () => app.replace({ kind: 'routes' }),
      }}
    >
      <WordCards app={app} terms={resolveTerms(route.termIds)} className={image && 'over-prompt'} />
      {image && <p className="prompt">{image}</p>}
      <div className="under">
        <p className="now">
          <button type="button" aria-expanded={how} onClick={() => setHow(!how)}>
            {copy.word.how}
          </button>
        </p>
        <div className="acts">
          <CopyButton
            app={app}
            main
            text={image || brief}
            label={copy.word.copy}
            done={copy.word.copied}
          />
          {image && (
            <CopyButton app={app} text={brief} label={copy.word.copyCode} done={copy.word.copied} />
          )}
          <button
            type="button"
            className="btn"
            aria-pressed={packed}
            onClick={() => app.add(core.map((term) => term.id))}
          >
            {packed ? copy.word.inPack : copy.word.addPack}
          </button>
        </div>
      </div>
      <div className="how" hidden={!how}>
        <ol>
          {route.steps?.map((step) => {
            const term = TERM_BY_ID.get(step.termId);
            return (
              term && (
                <li key={step.termId}>
                  <b lang="en">{term.term}.</b> {step.why}
                </li>
              )
            );
          })}
        </ol>
        {route.verification && (
          <div>
            <p>
              <b>{copy.routes.verify}.</b> {route.verification}
            </p>
          </div>
        )}
      </div>
    </Page>
  );
}
