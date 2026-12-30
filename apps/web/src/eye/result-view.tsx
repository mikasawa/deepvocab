import { useEffect, useMemo, useRef, useState } from 'react';
import { EYE_TRIAL_BY_ID, type EyeTrialId } from '@deepvocab/core/data/eye-trials';
import type { EyeCopy } from '@deepvocab/core/i18n/eye/en';
import {
  encodeEyeChallenge,
  EYE_ROUNDS,
  eyeChartText,
  type EyeRound,
} from '@deepvocab/core/lib/eye-test';
import { interpolate, plural } from '@deepvocab/core/lib/i18n';
import { DEFAULT_PUBLIC_URL } from '@deepvocab/core/lib/shared';
import type { Locale } from '@deepvocab/core/types';
import { copyText } from '@/components/layout/clipboard';
import { assetUrl } from '@/lib/assets';
import { CARD, cardImage, drawCard, type CardContent } from './card';
import type { Game } from './use-game';

const FOCUS_MS = 1300;

/** The page's own address, except on a local build, whose links nobody else could open. */
function publicAddress(): string {
  const { hostname, origin, pathname } = window.location;
  const isLocal = hostname === 'localhost' || hostname === '127.0.0.1';
  return isLocal ? `${DEFAULT_PUBLIC_URL}/eye/` : origin + pathname;
}

function headline(copy: EyeCopy, locale: Locale, { result }: Game): string {
  const { verdict, score } = result;
  if (verdict === 'sharp') return plural(locale, copy.result.sharp, EYE_ROUNDS - score);
  return copy.result[verdict];
}

function duel(copy: EyeCopy, { result, friend }: Game): string | undefined {
  if (!friend) return undefined;
  const theirs = friend.filter(Boolean).length;
  const { score } = result;
  const template = score > theirs ? 'win' : score < theirs ? 'lose' : 'draw';
  return interpolate(copy.result[template], { mine: score, theirs });
}

function Card({ content, alt, still }: { content: CardContent; alt: string; still: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const pen = canvas.current?.getContext('2d');
    if (!pen) return undefined;
    let frame = 0;
    let live = true;
    let elapsed = 0;
    let last = 0;
    let done = false;
    const draw = (now: number) => {
      frame = 0;
      if (!live || document.hidden) return;
      if (last) elapsed += Math.min(now - last, 50);
      last = now;
      const focus = still ? 1 : Math.min(1, elapsed / FOCUS_MS);
      drawCard(pen, content, focus);
      if (focus < 1) frame = requestAnimationFrame(draw);
      else done = true;
    };
    const sync = () => {
      if (!live || done) return;
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
        last = 0;
      } else if (!frame) {
        last = 0;
        frame = requestAnimationFrame(draw);
      }
    };
    document.addEventListener('visibilitychange', sync);
    // The chart is all type: drawing before Manrope arrives would flash a fallback face.
    void document.fonts.load('800 100px Manrope').finally(() => {
      sync();
    });
    return () => {
      live = false;
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [content, still]);
  return (
    <canvas
      ref={canvas}
      className="eye-card"
      width={CARD.width}
      height={CARD.height}
      role="img"
      aria-label={alt}
    />
  );
}

/** A scene is one picture cut in two; a lab holds text, so it is shown whole. */
function Pair({ id, dark }: { id: EyeTrialId; dark: boolean }) {
  const scene = EYE_TRIAL_BY_ID.get(id)?.kind === 'scene';
  const base = `wall/${id}${dark && !scene ? '-dark' : ''}`;
  return (
    <span className="pair" data-cut={scene || undefined} aria-hidden="true">
      <img src={assetUrl(`${base}-after.webp`)} alt="" decoding="async" />
      {scene && (
        <img className="before" src={assetUrl(`${base}-before.webp`)} alt="" decoding="async" />
      )}
    </span>
  );
}

function Words({
  rounds,
  copy,
  dark,
}: {
  rounds: readonly EyeRound[];
  copy: EyeCopy;
  dark: boolean;
}) {
  return (
    <ul className="eye-words">
      {rounds.map(({ trialId }) => {
        const { name, note } = copy.trials[trialId];
        return (
          <li key={trialId}>
            <a href={assetUrl(`t/${trialId}/`)}>
              <Pair id={trialId} dark={dark} />
              <b>{name}</b>
            </a>
            <p>{note}</p>
          </li>
        );
      })}
    </ul>
  );
}

export function ResultView({
  game,
  copy,
  locale,
  dark,
  still,
}: {
  game: Game;
  copy: EyeCopy;
  locale: Locale;
  dark: boolean;
  still: boolean;
}) {
  const { result, rounds, seed } = game;
  const { score, hits } = result;
  const text = copy.result;
  const [status, setStatus] = useState<'copied' | 'failed'>();
  const heading = useRef<HTMLHeadingElement>(null);
  const address = publicAddress();
  const link = `${address}#${encodeEyeChallenge({ seed, hits })}`;

  const content = useMemo<CardContent>(
    () => ({
      hits,
      score: String(score),
      outOf: `/${EYE_ROUNDS}`,
      line:
        score === EYE_ROUNDS
          ? text.cardPerfect
          : plural(locale, text.cardMissed, EYE_ROUNDS - score),
      address: address.replace(/^https?:\/\//, '').replace(/\/$/, ''),
      dark,
    }),
    [hits, score, text, locale, address, dark],
  );

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!status) return undefined;
    const id = window.setTimeout(() => setStatus(undefined), 2200);
    return () => window.clearTimeout(id);
  }, [status]);

  const file = async () => {
    const blob = await cardImage(content);
    return blob && new File([blob], `eye-test-${score}-of-10.png`, { type: 'image/png' });
  };

  async function challenge() {
    const message = `${interpolate(text.share, { score })} ${link}`;
    // The system sheet is only better than a copied link where messaging apps live: on phones.
    if (matchMedia('(pointer: coarse)').matches && typeof navigator.share === 'function') {
      const image = await file();
      const files = image ? [image] : [];
      const data = navigator.canShare?.({ files }) ? { text: message, files } : { text: message };
      try {
        await navigator.share(data);
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    const ok = await copyText(`${message}\n\n${eyeChartText(hits)}`);
    setStatus(ok ? 'copied' : 'failed');
  }

  async function save() {
    const image = await file();
    if (!image) return;
    const url = URL.createObjectURL(image);
    const a = document.createElement('a');
    a.href = url;
    a.download = image.name;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }

  const missed = rounds.filter((_, i) => !hits[i]);
  const seen = rounds.filter((_, i) => hits[i]);
  const pack = (missed.length ? missed : seen).map((r) => r.trialId).join(',');
  const versus = duel(copy, game);
  return (
    <main className="eye-result">
      <div className="eye-stage">
        <Card content={content} alt={interpolate(text.cardAlt, { score })} still={still} />
      </div>
      <div className="eye-verdict">
        <h1 ref={heading} tabIndex={-1}>
          {headline(copy, locale, game)}
        </h1>
        {versus && <p className="eye-versus">{versus}</p>}
        <div className="eye-actions">
          <button type="button" className="eye-solid" onClick={() => void challenge()}>
            <span aria-live="polite">
              {status === 'copied'
                ? text.copied
                : status === 'failed'
                  ? text.copyFailed
                  : text.challenge}
            </span>
          </button>
          <button type="button" className="eye-quiet" onClick={() => void save()}>
            {text.save}
          </button>
          <button type="button" className="eye-quiet" onClick={game.restart}>
            {text.again}
          </button>
        </div>
        <section>
          <h2>{missed.length ? text.missed : text.seen}</h2>
          <Words rounds={missed.length ? missed : seen} copy={copy} dark={dark} />
          <a className="eye-quiet" href={assetUrl(`atlas/#pack=${pack}`)}>
            {text.open}
          </a>
        </section>
      </div>
    </main>
  );
}
