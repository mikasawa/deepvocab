import { DOMAINS } from '@deepvocab/core/data/domains';
import { interpolate } from '@deepvocab/core/lib/i18n';
import {
  PROMPT_PACK_RECOMMENDED_MAX,
  formatPromptPack,
  getPackHealth,
} from '@deepvocab/core/lib/prompt-pack';
import { URL_LIMITS } from '@deepvocab/core/lib/url-state';
import { CopyButton } from '@/components/layout/actions';
import { resolveTerms } from '@/components/layout/term-meta';
import type { Atlas } from '@/components/layout/use-atlas';
import { buildShareUrl } from '@/lib/url-state';
import { Page } from './page';
import { WordCards } from './word-cards';

/** The words you collected, and one button that gives them all to an AI. */
export function PackPage({ app }: { app: Atlas }) {
  const { copy, locale, ids, pack } = app;
  const terms = resolveTerms(ids);
  if (!terms.length)
    return (
      <Page app={app} name={copy.pack.title} lead={copy.pack.empty}>
        <div className="under">
          <button type="button" className="btn main" onClick={() => app.open({ kind: 'routes' })}>
            {copy.pack.recipes}
          </button>
        </div>
      </Page>
    );
  const text = formatPromptPack(terms, DOMAINS, 'agent-brief', locale, { pack });
  return (
    <Page
      app={app}
      name={copy.pack.title}
      lead={app.sharedPack ? copy.pack.shared : copy.pack.lead}
    >
      <WordCards app={app} terms={terms} remove={copy.pack.remove} />
      <div className="under">
        <p className="now" role="status">
          {getPackHealth(terms.length) === 'overloaded' &&
            interpolate(copy.pack.overloadWarning, { max: PROMPT_PACK_RECOMMENDED_MAX })}
        </p>
        <div className="acts">
          <CopyButton app={app} main text={text} label={copy.pack.copy} />
          {ids.length <= URL_LIMITS.pack && (
            <CopyButton
              app={app}
              text={buildShareUrl({ pack: ids, lang: locale !== 'en' ? locale : undefined })}
              label={copy.pack.share}
            />
          )}
          <button type="button" className="btn" onClick={app.clearPack}>
            {copy.pack.clear}
          </button>
        </div>
      </div>
    </Page>
  );
}
