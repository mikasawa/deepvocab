import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { EYE_TRIAL_BY_ID } from '@deepvocab/core/data/eye-trials';
import type { EyeCopy } from '@deepvocab/core/i18n/eye/en';
import { loadEyeCopy } from '@deepvocab/core/i18n/eye/loader';
import { LOCALE_META } from '@deepvocab/core/i18n/types';
import { EYE_ROUNDS, type EyeSide } from '@deepvocab/core/lib/eye-test';
import { interpolate } from '@deepvocab/core/lib/i18n';
import type { Locale } from '@deepvocab/core/types';
import { ArrowIcon, BrandMark } from '@/components/layout/actions';
import { LanguageMenu } from '@/components/layout/language-menu';
import { useReduced } from '@/components/specimens/shared/canvas-kit';
import { assetUrl, MAKER } from '@/lib/assets';
import { savePreference } from '@/lib/preferences';
import { Pane, type PaneProps } from './pane';
import { ResultView } from './result-view';
import { SceneDirector } from './scene-director';
import { SceneRenderer } from './scene-renderer';
import { buildShot, projectLook, sceneTrial } from './scene-trials';
import { useGame, type Game } from './use-game';
import { useSweep } from './use-sweep';

/** A press this soon after an answer is the tail of the same tap, not a wish to move on. */
const DOUBLE_TAP_MS = 180;
const MAX_DPR = 2;
const KEYS: Readonly<Record<string, EyeSide>> = {
  ArrowLeft: 'a',
  ArrowUp: 'a',
  '1': 'a',
  ArrowRight: 'b',
  ArrowDown: 'b',
  '2': 'b',
};

function prefetchCopy(locale: Locale) {
  loadEyeCopy(locale).catch(() => undefined);
}

type Look = NonNullable<PaneProps['reveal']>['look'];

/** Projects the spot where a scene's difference shows, once the round is answered. */
function useLook(game: Game, frame: { width: number; height: number }, stored: boolean): Look {
  const { round, phase } = game;
  const [look, setLook] = useState<{ index: number; at: Look }>();
  useEffect(() => {
    const trial = sceneTrial(round);
    // The stored renders have a camera of their own, so the ring would miss the spot.
    if (phase !== 'reveal' || stored || !trial?.look || !frame.height) return undefined;
    let live = true;
    trial.load().then(
      (scene) => {
        const shot = buildShot(scene, round, round.values[round.answer]);
        if (live) {
          setLook({ index: round.index, at: projectLook(round, shot, frame.width / frame.height) });
        }
      },
      // Without the scene there is no ring around the spot; the note still says it in words.
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [round, phase, frame, stored]);
  return phase === 'reveal' && look?.index === round.index ? look.at : undefined;
}

function Play({
  game,
  copy,
  locale,
  dark,
  still,
  director,
}: {
  game: Game;
  copy: EyeCopy;
  locale: Locale;
  dark: boolean;
  still: boolean;
  director: SceneDirector;
}) {
  const { round, rounds, phase, picks, friend } = game;
  const trial = EYE_TRIAL_BY_ID.get(round.trialId);
  if (!trial) throw new Error(`Unknown trial ${round.trialId}`);
  const panes = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState({ width: 0, height: 0 });
  const answeredAt = useRef(0);
  const revealed = phase === 'reveal';
  const status = useSyncExternalStore(director.subscribe, () => director.status(round));
  const ready = status === 'ready';
  /** Stored pictures show the full difference in every round: no numbers, no slider in between. */
  const stored = useSyncExternalStore(director.subscribe, () => director.isStored(round));
  const onlyEnds = useSyncExternalStore(director.subscribe, () => director.hasOnlyEnds(round));

  useLayoutEffect(() => {
    const pane = panes.current?.firstElementChild;
    if (!pane) return undefined;
    const measure = () => {
      const { width, height } = pane.getBoundingClientRect();
      setFrame((old) => (old.width === width && old.height === height ? old : { width, height }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(pane);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (!frame.width || !frame.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    director.setStage({
      width: Math.round(frame.width * dpr),
      height: Math.round(frame.height * dpr),
      dark,
    });
    director.show(round);
    // Two rounds ahead: a scene behind an interface round still gets its time.
    for (const next of rounds.slice(round.index, round.index + 2)) director.prefetch(next);
  }, [director, round, rounds, frame, dark]);

  const stepped = round.kind === 'scene' && !director.canPreview(round);
  const [swept, drag] = useSweep(
    revealed && !still && round.kind !== 'motion',
    stepped,
    round.index,
  );
  // The number and the spoken value follow the picture, also when drawing fails under the slider.
  const share = onlyEnds ? Math.round(swept) : swept;
  const look = useLook(game, frame, stored);

  const pick = useCallback(
    (side: EyeSide) => {
      if (phase !== 'pick' || !ready) return;
      answeredAt.current = performance.now();
      game.pick(side);
      navigator.vibrate?.(side === round.answer ? 12 : [28, 50, 28]);
    },
    [game, phase, ready, round],
  );
  const next = useCallback(() => {
    if (phase === 'reveal' && performance.now() - answeredAt.current > DOUBLE_TAP_MS) game.next();
  }, [game, phase]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.repeat || e.defaultPrevented) return;
      const target = e.target instanceof HTMLElement ? e.target : null;
      if (target?.closest('.lang-menu')) return;
      const side = KEYS[e.key];
      if (side && phase === 'pick') pick(side);
      else if (phase === 'reveal' && (e.key === 'Enter' || e.key === ' ')) {
        // Links and theme buttons keep their own Enter; everything else goes on.
        if (target?.closest('a, .eye-top button')) return;
        next();
      } else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, pick, next]);

  const picked = picks[round.index - 1];
  const hit = picked === round.answer;
  const words = copy.trials[round.trialId];
  const { bcp47 } = LOCALE_META[locale];
  const renderPane = (side: EyeSide) => (
    <Pane
      key={side}
      side={side}
      round={round}
      trial={trial}
      director={director}
      copy={copy}
      bcp47={bcp47}
      dark={dark}
      still={still}
      epoch={game.since}
      ready={ready}
      onPick={pick}
      reveal={
        revealed
          ? {
              picked: picked === side,
              mark: side === round.answer ? 'better' : picked === side ? 'wrong' : undefined,
              look,
              share: side === round.answer ? undefined : share,
              onShare: drag,
              step: stepped ? 1 : 'any',
              numbers: !stored,
            }
          : undefined
      }
    />
  );
  const intro = friend
    ? interpolate(copy.introFriend, { score: friend.filter(Boolean).length })
    : stored
      ? copy.introStored
      : copy.intro;
  return (
    <main className="eye-play">
      <div className="eye-panes" ref={panes}>
        {renderPane('a')}
        {renderPane('b')}
        {status === 'loading' && <p className="eye-loading">{copy.loading}</p>}
        {status === 'failed' && (
          <div className="eye-failed" role="alert">
            <p>{copy.failed}</p>
            <button type="button" className="eye-solid" onClick={() => director.retry(round)}>
              {copy.retry}
            </button>
          </div>
        )}
      </div>
      <div className="eye-caption" data-phase={phase}>
        {revealed ? (
          <>
            <div className="eye-term">
              <h2>{trial.term}</h2>
              {words.name !== trial.term && <p>{words.name}</p>}
            </div>
            <p className="eye-note" role="status">
              <b>{hit ? copy.hit : copy.miss}</b> {words.note}
              {friend && <span> {friend[round.index - 1] ? copy.friendHit : copy.friendMiss}</span>}
            </p>
            {/* oxlint-disable-next-line jsx-a11y/no-autofocus -- Enter must go on right after an answer. */}
            <button type="button" className="eye-solid eye-next" onClick={next} autoFocus>
              {round.index === EYE_ROUNDS ? copy.finish : copy.next}
              <ArrowIcon />
            </button>
          </>
        ) : (
          <>
            <h1>{copy.question}</h1>
            <p className="eye-hint">
              {round.index === 1 && intro}
              {stored && <span> {copy.stored}</span>}
            </p>
            <p className="eye-keys">{copy.keys}</p>
          </>
        )}
      </div>
    </main>
  );
}

export function EyeApp({
  initialLocale,
  initialCopy,
}: {
  initialLocale: Locale;
  initialCopy: EyeCopy;
}) {
  const game = useGame();
  const still = useReduced();
  const [{ locale, copy }, setLanguage] = useState({ locale: initialLocale, copy: initialCopy });
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark');
  const director = useMemo(() => new SceneDirector(SceneRenderer.create()), []);
  useEffect(() => () => director.dispose(), [director]);
  const { phase, round } = game;

  useLayoutEffect(() => {
    document.documentElement.lang = LOCALE_META[locale].bcp47;
    document.title = copy.title;
  }, [locale, copy]);

  // A new seed starts from an empty store; the first `show` fills it again.
  const { seed } = game;
  const lastSeed = useRef(seed);
  useLayoutEffect(() => {
    if (lastSeed.current === seed) return;
    lastSeed.current = seed;
    director.reset();
  }, [director, seed]);

  function toggleTheme() {
    const theme = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    savePreference('theme', theme);
    setDark(!dark);
  }

  function chooseLocale(next: Locale) {
    savePreference('locale', next);
    void loadEyeCopy(next).then((loaded) => setLanguage({ locale: next, copy: loaded }));
  }

  return (
    <div className="eye">
      <header className="eye-top">
        <p className="named">
          <a className="brand" href={assetUrl('')}>
            <BrandMark />
            <span>DeepVocab</span>
          </a>
          <a className="by" lang="en" href={MAKER.url} target="_blank" rel="noopener">
            by {MAKER.name}
          </a>
        </p>
        {phase !== 'done' && (
          <p className="eye-progress">{interpolate(copy.progress, { n: round.index })}</p>
        )}
        <div className="utils">
          <LanguageMenu
            locale={locale}
            label={copy.language}
            onSelect={chooseLocale}
            prefetch={prefetchCopy}
          />
          <button
            type="button"
            className="ub"
            aria-label={copy.theme}
            aria-pressed={dark}
            onClick={toggleTheme}
          >
            <span className="sw" aria-hidden="true" />
          </button>
        </div>
      </header>
      {phase === 'done' ? (
        <ResultView game={game} copy={copy} locale={locale} dark={dark} still={still} />
      ) : (
        <Play
          key={seed}
          game={game}
          copy={copy}
          locale={locale}
          dark={dark}
          still={still}
          director={director}
        />
      )}
    </div>
  );
}
