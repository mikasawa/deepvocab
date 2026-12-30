/**
 * The eye test: a pure, seeded round generator, scoring and the share codec.
 * The same seed always yields the same ten rounds, so a link is a rematch.
 */
import { EYE_TRIALS, type EyeKind, type EyeTrial, type EyeTrialId } from '../data/eye-trials';

export const EYE_ROUNDS = 10;
/** What guessing scores on average: two options, ten rounds. */
export const EYE_COIN_SCORE = EYE_ROUNDS / 2;

export type EyeSide = 'a' | 'b';

export interface EyeRound {
  /** 1-based position. */
  index: number;
  trialId: EyeTrialId;
  kind: EyeKind;
  /** Which side holds the better-made version. */
  answer: EyeSide;
  /** The one parameter that differs, per side. */
  values: Readonly<Record<EyeSide, number>>;
  /** Three seeded numbers in [0, 1) that vary viewpoint and content, shared by both sides. */
  variation: readonly [number, number, number];
}

// ─── Seeded randomness ─────────────────────────────────────────────────────

const SEED_ALPHABET = '23456789abcdefghjkmnpqrstuvwxyz';
const SEED_LENGTH = 5;
/** First character of every link. Bump it whenever a seed would produce different rounds. */
const GENERATOR = '1';

/** mulberry32 over an FNV-1a hash: small, fast and identical in every JS engine. */
function randomFrom(seed: string): () => number {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 0x01000193);
  let state = h >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), state | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Turns any source of randomness in [0, 1) into a shareable seed. */
export function createEyeSeed(random: () => number): string {
  let out = '';
  for (let i = 0; i < SEED_LENGTH; i++) {
    out += SEED_ALPHABET[Math.floor(random() * SEED_ALPHABET.length) % SEED_ALPHABET.length];
  }
  return out;
}

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const a = out[i];
    const b = out[j];
    if (a !== undefined && b !== undefined) {
      out[i] = b;
      out[j] = a;
    }
  }
  return out;
}

// ─── Rounds ────────────────────────────────────────────────────────────────

/** 0 in round 1, 1 in round 10. */
export function eyeDifficulty(index: number): number {
  return Math.min(1, Math.max(0, (index - 1) / (EYE_ROUNDS - 1)));
}

/** The weaker side's parameter: the gap to `better` only ever shrinks with the round. */
export function weakerValue(trial: EyeTrial, index: number): number {
  const d = eyeDifficulty(index);
  return Number((trial.obvious + (trial.subtle - trial.obvious) * d).toFixed(4));
}

const longestRun = (values: readonly string[]) => {
  let best = 0;
  let run = 0;
  values.forEach((v, i) => {
    run = v === values[i - 1] ? run + 1 : 1;
    best = Math.max(best, run);
  });
  return best;
};

/** Five scenes, four interfaces, one motion. A scene opens, and no kind runs three deep. */
function drawKinds(random: () => number): EyeKind[] {
  const rest: EyeKind[] = [
    ...Array<EyeKind>(4).fill('scene'),
    ...Array<EyeKind>(4).fill('interface'),
    'motion',
  ];
  return ['scene', ...shuffle(rest, random)];
}

/** Fills the rounds with the fewest candidates first; undefined when this pattern cannot work. */
function drawTrials(kinds: readonly EyeKind[], random: () => number): EyeTrial[] | undefined {
  const pool = shuffle<EyeTrial>(EYE_TRIALS, random);
  const slots = kinds.map((kind, i) => ({
    i,
    options: pool.filter((t) => t.kind === kind && t.from <= i + 1 && t.to >= i + 1),
  }));
  const used = new Set<string>();
  const picked: (EyeTrial | undefined)[] = kinds.map(() => undefined);
  for (const { i, options } of [...slots].sort((a, b) => a.options.length - b.options.length)) {
    const trial = options.find((t) => !used.has(t.id));
    if (!trial) return undefined;
    used.add(trial.id);
    picked[i] = trial;
  }
  return picked.filter((t) => t !== undefined);
}

function isTrialId(id: string): id is EyeTrialId {
  return EYE_TRIALS.some((t) => t.id === id);
}

export function buildEyeRounds(seed: string): EyeRound[] {
  const random = randomFrom(GENERATOR + seed);
  for (let attempt = 0; attempt < 500; attempt++) {
    const kinds = drawKinds(random);
    if (longestRun(kinds) > 2) continue;
    const trials = drawTrials(kinds, random);
    if (!trials) continue;
    const sides = trials.map((): EyeSide => (random() < 0.5 ? 'a' : 'b'));
    // Four in a row reads as a pattern and invites guessing by streak.
    if (longestRun(sides) > 3) continue;
    return trials.map((trial, i) => {
      const answer = sides[i] ?? 'a';
      const weaker = weakerValue(trial, i + 1);
      if (!isTrialId(trial.id)) throw new Error(`Unknown eye trial ${trial.id}`);
      return {
        index: i + 1,
        trialId: trial.id,
        kind: trial.kind,
        answer,
        values: {
          a: answer === 'a' ? trial.better : weaker,
          b: answer === 'b' ? trial.better : weaker,
        },
        variation: [random(), random(), random()],
      };
    });
  }
  throw new Error(`No valid eye test for seed "${seed}"`);
}

export function weakerSide(round: EyeRound): EyeSide {
  return round.answer === 'a' ? 'b' : 'a';
}

// ─── Scoring ───────────────────────────────────────────────────────────────

export type EyeVerdict = 'perfect' | 'sharp' | 'coin' | 'below';

export interface EyeScore {
  score: number;
  /** One flag per round, in order. */
  hits: boolean[];
  missed: EyeTrialId[];
  verdict: EyeVerdict;
}

export function verdictFor(score: number): EyeVerdict {
  if (score >= EYE_ROUNDS) return 'perfect';
  if (score > EYE_COIN_SCORE) return 'sharp';
  return score === EYE_COIN_SCORE ? 'coin' : 'below';
}

export function scoreEye(
  rounds: readonly EyeRound[],
  picks: readonly (EyeSide | undefined)[],
): EyeScore {
  const hits = rounds.map((round, i) => picks[i] === round.answer);
  const score = hits.filter(Boolean).length;
  return {
    score,
    hits,
    missed: rounds.filter((_, i) => !hits[i]).map((r) => r.trialId),
    verdict: verdictFor(score),
  };
}

// ─── Share codec ───────────────────────────────────────────────────────────

export interface EyeChallenge {
  seed: string;
  /** The sender's result, round by round. Absent when nobody has played yet. */
  hits?: boolean[];
}

const CODE_RE = new RegExp(`^${GENERATOR}([${SEED_ALPHABET}]{${SEED_LENGTH}})(?:-([0-9a-v]{2}))?$`);

/** `1k7f2m` or, with a result to beat, `1k7f2m-vv`: ten hits packed in two base-32 digits. */
export function encodeEyeChallenge({ seed, hits }: EyeChallenge): string {
  const base = GENERATOR + seed;
  if (hits?.length !== EYE_ROUNDS) return base;
  const mask = hits.reduce((n, hit, i) => n + (hit ? 2 ** i : 0), 0);
  return `${base}-${mask.toString(32).padStart(2, '0')}`;
}

/** Reads a code out of a hash or a bare string. Anything malformed is `undefined`. */
export function decodeEyeChallenge(input: string | null | undefined): EyeChallenge | undefined {
  const match = CODE_RE.exec((input ?? '').trim().replace(/^#/, '').toLowerCase());
  const seed = match?.[1];
  if (!seed) return undefined;
  if (!match[2]) return { seed };
  const mask = Number.parseInt(match[2], 32);
  return { seed, hits: Array.from({ length: EYE_ROUNDS }, (_, i) => ((mask >> i) & 1) === 1) };
}

// ─── The chart ─────────────────────────────────────────────────────────────

/** An eye chart with one letter per round: 1 + 2 + 3 + 4 = 10. */
export const EYE_CHART = [
  ['C'],
  ['A', 'N'],
  ['Y', 'O', 'U'],
  ['S', 'E', 'E', '?'],
] as const satisfies readonly (readonly string[])[];

/** The chart as plain text for places that take no image; a missed round loses its letter. */
export function eyeChartText(hits: readonly boolean[]): string {
  let i = 0;
  return EYE_CHART.map((row) => row.map((letter) => (hits[i++] ? letter : '░')).join(' ')).join(
    '\n',
  );
}
