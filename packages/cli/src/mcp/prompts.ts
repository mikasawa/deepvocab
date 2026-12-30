import { oneLine } from '@deepvocab/core/lib/shared';
import { LOCALES } from '@deepvocab/core/types';
import {
  ProtocolError,
  ProtocolErrorCode,
  completable,
  type McpServer,
  type PromptMessage,
} from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import { opAudit } from '../audit';
import { oneOf, opPack, opPaths, opTranslate, resolveLang } from '../operations';
import { renderAudit, renderHits } from '../render';
import { PHRASE_MODES, UsageError, type LoadedDataset } from '../types';
import { completeLocalizedSymptoms, rankCompletions } from './completions';
import { SERVER_ICONS } from './metadata';
import { domainResourceUri, pathResourceUri, renderDomainReference } from './resources';

function invalidParams(message: string): ProtocolError {
  return new ProtocolError(ProtocolErrorCode.InvalidParams, message);
}

function toInvalidParams<T>(fn: () => T): T {
  try {
    return fn();
  } catch (error) {
    if (error instanceof UsageError) throw invalidParams(error.message);
    throw error;
  }
}

function optTrim(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

const completeLang = (value: string) => rankCompletions(LOCALES, value);
const completeMode = (value: string) => rankCompletions(PHRASE_MODES, value);

export function registerPrompts(server: McpServer, getVocab: () => Promise<LoadedDataset>): void {
  const completeDomain = async (value: string) =>
    rankCompletions(
      (await getVocab()).domains.map((d) => d.id),
      value,
    );
  const completeRecipe = async (value: string) =>
    rankCompletions(
      (await getVocab()).paths.map((p) => p.id),
      value,
    );
  const completeSymptom = async (value: string, context?: { arguments?: Record<string, string> }) =>
    completeLocalizedSymptoms(await getVocab(), value, context);

  server.registerPrompt(
    'diagnose-and-fix',
    {
      title: 'Diagnose & Fix Craft Flaw',
      description:
        'Turn a vague visual, UI, game-feel, motion, or audio complaint into a diagnosed Fix-it Recipe (or top 3 levers) with Pitfall Gate and verification check.',
      icons: SERVER_ICONS,
      argsSchema: z.object({
        symptom: completable(
          z
            .string()
            .min(1)
            .describe(
              `The vague flaw or complaint in any supported language (${LOCALES.join(', ')}), e.g. "looks plastic" or "buttons feel dead".`,
            ),
          completeSymptom,
        ),
        mode: completable(
          z.string().describe('Target medium: "code" (default) or "image".'),
          completeMode,
        ).optional(),
        subject: z
          .string()
          .describe('Optional target file, component, or concrete scene/era description.')
          .optional(),
        lang: completable(
          z
            .string()
            .describe(`Output language (${LOCALES.join(', ')}). Auto-detected when omitted.`),
          completeLang,
        ).optional(),
      }),
    },
    async (args) => {
      const vocab = await getVocab();
      const symptom = args.symptom.trim();
      if (!symptom) throw invalidParams('symptom must not be empty');
      const mode = oneOf(PHRASE_MODES, optTrim(args.mode) ?? 'code');
      if (!mode) {
        throw invalidParams(`mode must be one of: ${PHRASE_MODES.join(', ')}`);
      }
      const subject = optTrim(args.subject);
      const lang = toInvalidParams(() => resolveLang(optTrim(args.lang), symptom));
      const diagnosis = toInvalidParams(() => opTranslate(vocab, { symptom, lang, limit: 5 }));
      const messages: PromptMessage[] = [];

      const recommended = diagnosis.recommendedPath;
      if (recommended) {
        const format = mode === 'image' ? 'image' : 'coding-brief';
        const recipeUri = pathResourceUri(recommended.id, format);
        const brief = toInvalidParams(() =>
          opPaths(vocab, { pathId: recommended.id, format, subject, lang }),
        );
        const text =
          'path' in brief
            ? (brief.text ??
              (format === 'image' ? brief.path.visualPrompt : brief.path.codingBrief))
            : '';
        if (text) {
          messages.push({
            role: 'user',
            content: {
              type: 'resource',
              resource: { uri: recipeUri, mimeType: 'text/markdown', text },
            },
          });
        }
      }

      const [min, max] = vocab.routeBudget;
      const instructions = [
        `Diagnose and fix this complaint: "${symptom}" (mode: ${mode}${subject ? `, target: ${oneLine(subject)}` : ''}).`,
        '',
        recommended
          ? `Apply Fix-it Recipe \`${recommended.id}\` attached above (${recommended.coreTermIds.join(', ')}).`
          : `No single preset recipe matched; use the top ${min}–${max} ranked levers below.`,
        '',
        mode === 'image'
          ? 'Keep the output strictly observable for image/video generation (zero shader/CSS/DSP jargon) and pair with concrete subject, era, and material art direction.'
          : 'Implement real physical/perceptual mechanisms with explicit parameters, keep canonical English lever names, run the Pitfall Gate on every lever, and verify before/after on the same state.',
        '',
        renderHits(diagnosis, 'Diagnosed levers for'),
      ].join('\n');

      messages.push({ role: 'user', content: { type: 'text', text: instructions } });
      return { description: `Surgical ${mode} fix workflow for "${symptom}"`, messages };
    },
  );

  server.registerPrompt(
    'craft-review',
    {
      title: 'Craft Review Checklist',
      description:
        'Generate a discipline-specific craft review checklist (naive vs craft + pitfalls) for 3D graphics, UI & typography, game feel, motion physics, or audio.',
      icons: SERVER_ICONS,
      argsSchema: z.object({
        domain: completable(
          z.string().min(1).describe('Craft domain: graphics, gamefeel, design, motion, or audio.'),
          completeDomain,
        ),
        target: z
          .string()
          .describe('Optional file, component, shader, or scene under review.')
          .optional(),
        lang: completable(
          z.string().describe(`Output language (${LOCALES.join(', ')}). Defaults to en.`),
          completeLang,
        ).optional(),
      }),
    },
    async (args) => {
      const vocab = await getVocab();
      const domainId = args.domain.trim();
      const domain = vocab.domains.find((d) => d.id === domainId);
      if (!domain) {
        throw invalidParams(
          `Unknown domain "${domainId}". Valid: ${vocab.domains.map((d) => d.id).join(', ')}`,
        );
      }
      const target = optTrim(args.target);
      const lang = toInvalidParams(() => resolveLang(optTrim(args.lang), target ?? ''));
      const uri = domainResourceUri(domain.id);
      const refMarkdown = renderDomainReference(vocab, domain.id);
      const coreTermIds = domain.terms
        .filter((t) => t.level === 'core')
        .slice(0, 8)
        .map((t) => t.id);
      const checklist = toInvalidParams(() =>
        opPack(vocab, {
          termIds: coreTermIds.length > 0 ? coreTermIds : domain.terms.slice(0, 6).map((t) => t.id),
          format: 'review-checklist',
          title: `${domain.name} Craft Review`,
          lang,
        }),
      );

      const messages: PromptMessage[] = [];
      if (refMarkdown) {
        messages.push({
          role: 'user',
          content: {
            type: 'resource',
            resource: { uri, mimeType: 'text/markdown', text: refMarkdown },
          },
        });
      }
      messages.push({
        role: 'user',
        content: {
          type: 'text',
          text: [
            `Review ${target ? `\`${oneLine(target)}\`` : 'the current work'} strictly against DeepVocab ${domain.name} craft criteria.`,
            'Report only concrete, observable defects backed by canonical English lever names and propose the minimal 3–6 lever fix pass (never rewrite unrelated parts).',
            '',
            checklist.text,
          ].join('\n'),
        },
      });
      return { description: `${domain.name} craft review checklist`, messages };
    },
  );

  server.registerPrompt(
    'image-prompt',
    {
      title: 'Observable Image / Video Prompt',
      description:
        'Pair concrete subject/era art direction with a Fix-it Recipe’s zero-jargon observable visual prompt for Midjourney, Flux, Sora, or Veo.',
      icons: SERVER_ICONS,
      argsSchema: z.object({
        recipe: completable(
          z
            .string()
            .min(1)
            .describe('Fix-it Recipe id (e.g. fix-plastic-3d, atmosphere-optics-camera).'),
          completeRecipe,
        ),
        subject: z
          .string()
          .min(1)
          .describe('Concrete subject, era, setting, and real-world material details.'),
        lang: completable(
          z
            .string()
            .describe(
              `Output language (${LOCALES.join(', ')}). Auto-detected from subject when omitted.`,
            ),
          completeLang,
        ).optional(),
      }),
    },
    async (args) => {
      const vocab = await getVocab();
      const recipeId = args.recipe.trim();
      const subject = args.subject.trim();
      if (!recipeId || !subject) {
        throw invalidParams('recipe and subject are required');
      }
      const lang = toInvalidParams(() => resolveLang(optTrim(args.lang), subject));
      const result = toInvalidParams(() =>
        opPaths(vocab, { pathId: recipeId, format: 'image', subject, lang }),
      );
      if (!('path' in result)) {
        throw invalidParams(`Unknown recipe "${recipeId}"`);
      }
      const promptText = result.text ?? result.path.visualPrompt;
      return {
        description: `Observable visual prompt combining "${recipeId}" with concrete art direction`,
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: [
                `Refine and output a single paste-ready image/video prompt anchored to this exact subject and Fix-it Recipe \`${recipeId}\`.`,
                'Rules: describe ONLY observable light, material response, optics, and wear. Never leak shader math, CSS properties, or DSP jargon. Preserve the concrete subject, era, and composition verbatim.',
                '',
                '### Draft prompt',
                promptText.trim(),
                ...(result.path.verification
                  ? ['', '### Visual verification check', result.path.verification]
                  : []),
              ].join('\n'),
            },
          },
        ],
      };
    },
  );

  server.registerPrompt(
    'coding-brief',
    {
      title: 'Ordered Coding-Agent Brief',
      description:
        'Produce an ordered 3–6 lever implementation brief with real math/physics triggers, Pitfall Gate, and verification check for a Fix-it Recipe.',
      icons: SERVER_ICONS,
      argsSchema: z.object({
        recipe: completable(
          z.string().min(1).describe('Fix-it Recipe id (e.g. fix-plastic-3d, studio-native-ui).'),
          completeRecipe,
        ),
        subject: z
          .string()
          .describe('Optional target file, component, scene, or system.')
          .optional(),
        lang: completable(
          z.string().describe(`Output language (${LOCALES.join(', ')}). Defaults to en.`),
          completeLang,
        ).optional(),
      }),
    },
    async (args) => {
      const vocab = await getVocab();
      const recipeId = args.recipe.trim();
      const subject = optTrim(args.subject);
      const lang = toInvalidParams(() => resolveLang(optTrim(args.lang), subject ?? ''));
      const result = toInvalidParams(() =>
        opPaths(vocab, { pathId: recipeId, format: 'coding-brief', subject, lang }),
      );
      if (!('path' in result)) {
        throw invalidParams(`Unknown recipe "${recipeId}"`);
      }
      const uri = pathResourceUri(recipeId, 'coding-brief');
      const briefText = result.text ?? result.path.codingBrief;
      return {
        description: `Ordered coding-agent brief for recipe "${recipeId}"`,
        messages: [
          {
            role: 'user',
            content: {
              type: 'resource',
              resource: { uri, mimeType: 'text/markdown', text: briefText },
            },
          },
          {
            role: 'user',
            content: {
              type: 'text',
              text: `Execute the attached DeepVocab coding brief for \`${recipeId}\` in step order. Inspect the current code first, implement real math/physics with zero fake shortcuts, check every Avoid line, and report the verification check.`,
            },
          },
        ],
      };
    },
  );

  server.registerPrompt(
    'audit-draft',
    {
      title: 'Audit & Upgrade Draft Prompt',
      description:
        'Run the deterministic DeepVocab craft linter on a draft prompt or brief, then rewrite it to remove vague adjectives, code-in-image leaks, and budget bloat.',
      icons: SERVER_ICONS,
      argsSchema: z.object({
        draft: z
          .string()
          .min(1)
          .describe('Draft prompt, agent brief, or design/shader specification to audit.'),
        mode: completable(
          z.string().describe('Target medium: "code" (default) or "image".'),
          completeMode,
        ).optional(),
        lang: completable(
          z
            .string()
            .describe(`Output language (${LOCALES.join(', ')}). Auto-detected when omitted.`),
          completeLang,
        ).optional(),
      }),
    },
    async (args) => {
      const vocab = await getVocab();
      const draft = args.draft.trim();
      if (!draft) throw invalidParams('draft must not be empty');
      const mode = optTrim(args.mode) ?? 'code';
      const lang = optTrim(args.lang);
      const audit = toInvalidParams(() => opAudit(vocab, { text: draft, mode, lang }));
      return {
        description: `Craft audit (${audit.verdict}, ${audit.score}/100) and rewrite plan`,
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: [
                `Upgrade the draft below using the deterministic DeepVocab audit report (mode: ${audit.mode}, verdict: ${audit.verdict}, score: ${audit.score}/100).`,
                'Keep the author’s concrete subject/intent intact, replace every vague phrase with its exact craft lever, strip any code/shader jargon leaks if mode is image, stay inside the 3–6 lever budget, and verify against the Pitfall Gate.',
                '',
                '### Original draft',
                draft,
                '',
                '### Deterministic audit report',
                renderAudit(audit),
              ].join('\n'),
            },
          },
        ],
      };
    },
  );
}
