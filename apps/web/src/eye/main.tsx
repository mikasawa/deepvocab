// oxlint-disable-next-line import/no-unassigned-import -- Tokens, header and language menu styles.
import '@/styles/app.css';
// oxlint-disable-next-line import/no-unassigned-import -- Styles for this page only.
import './eye.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { EN_EYE } from '@deepvocab/core/i18n/eye/en';
import { loadEyeCopy } from '@deepvocab/core/i18n/eye/loader';
import { resolveInitialLocale } from '@/lib/preferences';
import { EyeApp } from './app';

const root = document.getElementById('root');
if (!root) throw new Error('Eye test: #root is missing from eye/index.html');

const locale = resolveInitialLocale();
const copy = await loadEyeCopy(locale).catch(() => EN_EYE);
createRoot(root).render(
  <StrictMode>
    <EyeApp initialLocale={locale} initialCopy={copy} />
  </StrictMode>,
);
