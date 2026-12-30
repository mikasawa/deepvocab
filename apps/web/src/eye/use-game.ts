import { useEffect, useMemo, useState } from 'react';
import {
  buildEyeRounds,
  createEyeSeed,
  decodeEyeChallenge,
  encodeEyeChallenge,
  scoreEye,
  type EyeChallenge,
  type EyeRound,
  type EyeScore,
  type EyeSide,
} from '@deepvocab/core/lib/eye-test';

export type Phase = 'pick' | 'reveal' | 'done';

export interface Game {
  seed: string;
  rounds: EyeRound[];
  round: EyeRound;
  picks: EyeSide[];
  phase: Phase;
  result: EyeScore;
  /** `performance.now()` when this round came up: the common start of both motions. */
  since: number;
  /** The sender's hits when this game came from a friend's link. */
  friend?: boolean[];
  pick: (side: EyeSide) => void;
  next: () => void;
  restart: () => void;
}

/** Secure randomness keeps two visitors from ever being dealt the same "random" game. */
function randomSeed(): string {
  const bytes = crypto.getRandomValues(new Uint32Array(8));
  let i = 0;
  return createEyeSeed(() => (bytes[i++ % bytes.length] ?? 0) / 2 ** 32);
}

/** Keeps the seed in the address bar, so a copied address replays the same rounds. */
function openGame(challenge: EyeChallenge | undefined): EyeChallenge {
  if (challenge) return challenge;
  const seed = randomSeed();
  window.history.replaceState(null, '', `#${encodeEyeChallenge({ seed })}`);
  return { seed };
}

interface State {
  challenge: EyeChallenge;
  picks: EyeSide[];
  /** 0-based round on screen; equals the number of rounds once the game is over. */
  at: number;
  since: number;
}

const start = (challenge?: EyeChallenge): State => ({
  challenge: openGame(challenge),
  picks: [],
  at: 0,
  since: performance.now(),
});

export function useGame(): Game {
  const [state, setState] = useState(() => start(decodeEyeChallenge(window.location.hash)));
  const { challenge, picks, at, since } = state;
  const rounds = useMemo(() => buildEyeRounds(challenge.seed), [challenge.seed]);
  const result = useMemo(() => scoreEye(rounds, picks), [rounds, picks]);

  useEffect(() => {
    // Opening another friend's link in the same tab only changes the hash.
    const onHash = () => {
      const next = decodeEyeChallenge(window.location.hash);
      if (next) setState(start(next));
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const round = rounds[Math.min(at, rounds.length - 1)];
  if (!round) throw new Error('The eye test has no rounds');
  return {
    seed: challenge.seed,
    friend: challenge.hits,
    rounds,
    round,
    picks,
    result,
    since,
    phase: at >= rounds.length ? 'done' : picks.length > at ? 'reveal' : 'pick',
    pick: (side) =>
      setState((s) => (s.picks.length > s.at ? s : { ...s, picks: [...s.picks, side] })),
    next: () =>
      setState((s) =>
        s.picks.length > s.at ? { ...s, at: s.at + 1, since: performance.now() } : s,
      ),
    restart: () => setState(start()),
  };
}
