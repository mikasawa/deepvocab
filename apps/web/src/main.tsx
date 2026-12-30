// oxlint-disable-next-line import/no-unassigned-import -- Vite bundles the global atlas styles.
import '@/styles/app.css';
// oxlint-disable-next-line import/no-unassigned-import -- The atlas layout follows the base styles.
import '@/styles/atlas.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { loadLocalePack } from '@deepvocab/core/i18n/loader';
import { LOCALE_META } from '@deepvocab/core/i18n/types';
import { App } from '@/app';
import { resolveInitialLocale } from '@/lib/preferences';
import { readUrlState } from '@/lib/url-state';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('DeepVocab: #root element is missing from index.html');

const initialLocale = resolveInitialLocale(readUrlState().lang);
document.documentElement.lang = LOCALE_META[initialLocale].bcp47;

// Load detected non-English locale pack before mount so non-English systems
// render natively on first paint with zero English flash.
if (initialLocale !== 'en') {
  await loadLocalePack(initialLocale).catch((error: unknown) => {
    console.error(`DeepVocab: failed to load locale "${initialLocale}"`, error);
  });
}
createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
