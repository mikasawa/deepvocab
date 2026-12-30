import { ROUTE_LABELS, packLabelsFor } from '@deepvocab/core/lib/prompt-pack';
import { oneLine } from '@deepvocab/core/lib/shared';
import { PROMPT_PACK_FORMATS, type Locale } from '@deepvocab/core/types';
import type {
  AuditResult,
  DomainsResult,
  HitListResult,
  PackResult,
  PathsResult,
  PhraseResult,
  RecommendedRoute,
  TermDetailResult,
} from './types';

function renderRecommendation(r: RecommendedRoute & { lang: Locale }): string[] {
  const ru = r.lang === 'ru';
  const R = ru ? ROUTE_LABELS.ru : ROUTE_LABELS.en;
  const lines = [
    `${ru ? 'Рекомендуемый рецепт' : 'Recommended Fix-it Recipe'}: ${r.title}  [${r.id}]`,
  ];
  if (r.symptom) lines.push(`  ${ru ? 'Симптом' : 'Symptom'}: ${oneLine(r.symptom)}`);
  lines.push(`  ${ru ? 'Ядро' : 'Core'}: ${r.coreTermIds.join(', ')}`);
  lines.push(
    `  ${ru ? 'Дальше' : 'Next'}: deepvocab path ${r.id}  (--format ${r.hasImagePrompt ? 'image | ' : ''}coding-brief)`,
  );
  lines.push(`  ${R.route}: ${r.url}`, '');
  return lines;
}

export function renderPhrases({ query, lang, results }: PhraseResult): string {
  if (results.length === 0) {
    return lang === 'ru'
      ? `Нет совпадений для «${query}».\n`
      : `No craft terms matched "${query}".\n`;
  }
  const avoidLabel = packLabelsFor(lang).avoid;
  return results
    .map(
      (r) =>
        `${r.term} (${r.id}) [${r.triggerHighlight}]\n${oneLine(r.phrase)}\n${avoidLabel}: ${oneLine(r.avoid)}\n`,
    )
    .join('\n');
}

export function renderHits(result: HitListResult, heading: string): string {
  const head = result.recommendedPath
    ? renderRecommendation({ ...result.recommendedPath, lang: result.lang })
    : [];
  if (result.results.length === 0) {
    return `${head.join('\n')}${head.length ? '\n' : ''}No craft terms matched "${result.query}". Try fewer or different words.\n`;
  }
  const lines = [...head, `${heading} "${result.query}":`, ''];
  result.results.forEach((r, i) => {
    const via = r.matchedVaguePhrase ? `  ← “${r.matchedVaguePhrase}”` : '';
    lines.push(`${i + 1}. ${r.term}  [${r.id} · ${r.domainId} · ${r.level}]${via}`);
    lines.push(`   ${oneLine(r.summary)}`);
    lines.push(`   Prompt: ${oneLine(r.promptFragment)}`);
    lines.push(`   Avoid:  ${oneLine(r.pitfall)}`);
    lines.push(`   Live:   ${r.url}`, '');
  });
  return lines.join('\n');
}

export function renderTerm(t: TermDetailResult): string {
  const L = packLabelsFor(t.lang);
  const lines = [
    `# ${t.term}  [${t.id} · ${t.domainId}/${t.categoryId} · ${L.level[t.level]}]`,
    '',
    oneLine(t.summary),
    '',
    t.explanation.trim(),
    '',
    `- ${L.naive}: ${oneLine(t.naive)}`,
    `- ${L.craft}: ${oneLine(t.craft)}`,
  ];
  if (t.insteadOf.length > 0) {
    lines.push(`- ${L.insteadOf}: ${t.insteadOf.map((p) => `“${oneLine(p)}”`).join(', ')}`);
  }
  lines.push(`- ${L.pitfall}: ${oneLine(t.pitfall)}`);
  if (t.related.length > 0) {
    lines.push(`- ${L.related}: ${t.related.map((r) => `${r.term} (${r.id})`).join(', ')}`);
  }
  lines.push('', `${L.promptFragment}:`, '', `> ${oneLine(t.promptFragment)}`, '');
  lines.push(t.specimen ? `Live specimen (${t.specimen.title}): ${t.url}` : `Live: ${t.url}`);
  return `${lines.join('\n')}\n`;
}

export function renderPaths(result: PathsResult): string {
  const ru = result.lang === 'ru';
  if ('path' in result) {
    if (result.text !== undefined) return result.text;
    const p = result.path;
    const flag = p.featured ? (ru ? ' · избранный' : ' · featured') : '';
    const lines = [
      `# ${p.title}  [${p.id} · ~${p.estimatedMinutes} min${flag}]`,
      '',
      oneLine(p.subtitle),
      '',
    ];
    if (p.symptom) lines.push(`${ru ? 'Симптом' : 'Symptom'}: ${oneLine(p.symptom)}`);
    if (p.beforeLabel) lines.push(`${ru ? 'До' : 'Before'}:  ${oneLine(p.beforeLabel)}`);
    if (p.afterLabel) lines.push(`${ru ? 'После' : 'After'}:   ${oneLine(p.afterLabel)}`);
    if (p.symptom || p.beforeLabel || p.afterLabel) lines.push('');
    lines.push(ru ? 'Шаги:' : 'Steps:');
    p.terms.forEach((t, i) => {
      const optional = t.optional ? (ru ? ' (необязательно)' : ' (optional)') : '';
      lines.push(`${i + 1}. ${t.term} (${t.id})${optional} — ${oneLine(t.summary)}`);
      if (t.why) lines.push(`   ${ru ? 'Зачем' : 'Why'}: ${oneLine(t.why)}`);
      if (t.lookFor) lines.push(`   ${ru ? 'Смотри' : 'Look for'}: ${oneLine(t.lookFor)}`);
    });
    const [min, max] = p.budget;
    lines.push(
      '',
      `${ru ? 'Ядро промпта' : 'Core prompt'} (${p.coreTermIds.length} ${ru ? 'терм.' : 'terms'} · ${ru ? 'бюджет' : 'budget'} ${min}–${max}): ${p.coreTermIds.join(', ')}`,
    );
    if (p.imagePrompt) {
      lines.push(
        '',
        ru
          ? 'Промпт для картинки (наблюдаемый — для Midjourney / Flux / Sora):'
          : 'Image prompt (observable — paste into Midjourney / Flux / Sora):',
        `> ${oneLine(p.imagePrompt)}`,
      );
    }
    const R = ru ? ROUTE_LABELS.ru : ROUTE_LABELS.en;
    if (p.verification) lines.push('', `${R.verify}: ${oneLine(p.verification)}`);
    lines.push(
      '',
      `Live: ${p.url}`,
      `${ru ? 'Форматы' : 'Formats'}: path ${p.id} --format ${p.imagePrompt ? 'image | ' : ''}coding-brief | ${PROMPT_PACK_FORMATS.join(' | ')}`,
      '',
      '---',
      '',
      p.brief,
    );
    return lines.join('\n');
  }
  const [min, max] = result.budget;
  const lines = [ru ? 'Маршруты Fix-it:' : 'Fix-it Routes:', ''];
  for (const p of result.paths) {
    const star = p.featured ? '★ ' : '  ';
    lines.push(
      `${star}${p.id}  ${p.title} (~${p.estimatedMinutes} min, ${p.coreTermIds.length} core terms)`,
    );
    if (p.symptom) lines.push(`    “${oneLine(p.symptom)}”`);
    lines.push(`    ${p.coreTermIds.join(', ')}`);
  }
  lines.push(
    '',
    `★ featured. Run \`path <id>\` for steps, the image prompt and a focused ${min}–${max} term brief.`,
  );
  return `${lines.join('\n')}\n`;
}

export function renderDomains(result: DomainsResult): string {
  const c = result.counts;
  const lines = [`DeepVocab · ${c.terms ?? '?'} terms · ${result.domains.length} domains`, ''];
  for (const d of result.domains) {
    lines.push(`${d.id} — ${d.name} (${d.termCount} terms)`);
    lines.push(`  ${oneLine(d.tagline)}`);
    for (const cat of d.categories) lines.push(`  - ${cat.id}: ${cat.name} (${cat.termCount})`);
    lines.push('');
  }
  return lines.join('\n');
}

export function renderPack(result: PackResult): string {
  return result.warning ? `> ${result.warning}\n\n${result.text}` : result.text;
}

export function renderAudit(result: AuditResult): string {
  const ru = result.lang === 'ru';
  const [min, max] = result.budget.recommended;
  const lines = [
    `# DeepVocab Audit · ${result.verdict.toUpperCase()} (${result.score}/100 · mode: ${result.mode})`,
    `${ru ? 'Бюджет рычагов' : 'Lever budget'}: ${result.budget.count} (${result.budget.status}; ${ru ? 'оптимум' : 'target'} ${min}–${max}, max ${result.budget.max})`,
    '',
  ];

  if (result.recommendedPath) {
    lines.push(...renderRecommendation({ ...result.recommendedPath, lang: result.lang }));
  }

  if (result.jargonLeaks.length > 0) {
    lines.push(ru ? '## Утечки кода/шейдеров в image-промпт' : '## Code / Shader Jargon Leaks');
    for (const leak of result.jargonLeaks) {
      lines.push(`- \`${leak.token}\` (${leak.category}) — ${leak.reason}`);
      lines.push(`  ${ru ? 'Замени на наблюдаемое' : 'Observable cue'}: ${leak.observableHint}`);
    }
    lines.push('');
  }

  if (result.vaguePhrases.length > 0) {
    lines.push(ru ? '## Размытые формулировки' : '## Vague Phrases → Exact Levers');
    for (const v of result.vaguePhrases) {
      lines.push(`- “${v.phrase}” → **${v.term}** (\`${v.termId}\`)`);
      lines.push(`  ${ru ? 'Триггер' : 'Trigger'}: ${v.replacement}`);
      lines.push(`  ${ru ? 'Избегай' : 'Avoid'}: ${v.avoid}`);
    }
    lines.push('');
  }

  if (result.detectedTerms.length > 0) {
    lines.push(ru ? '## Обнаруженные рычаги и Pitfall Gate' : '## Detected Levers & Pitfall Gate');
    for (const t of result.detectedTerms) {
      lines.push(
        `- [ ] **${t.term}** (\`${t.id}\`) — ${ru ? 'проверь' : 'guard against'}: ${t.avoid}`,
      );
    }
    lines.push('');
  }

  if (result.issues.length === 0) {
    lines.push(
      ru
        ? 'Нарушений не найдено. Проверь Pitfall Gate выше и сравни кадр/состояние до и после.'
        : 'No issues found. Verify the Pitfall Gate above on the same frame/state before and after.',
    );
  } else {
    lines.push(ru ? '## Итог проверок' : '## Diagnostics');
    for (const issue of result.issues) {
      lines.push(`- [${issue.severity}] ${issue.code}: ${issue.message}`);
      lines.push(`  → ${issue.suggestion}`);
    }
  }
  return `${lines.join('\n')}\n`;
}
