/**
 * A shoe shop's menu and one goal. "Smell" is cosine similarity over a small
 * table of associations written by hand: a stand-in for human judgement, enough
 * to show the mechanism and nothing more.
 */
type Topics = readonly [
  refund: number,
  order: number,
  help: number,
  product: number,
  account: number,
  company: number,
];

/** "I want my money back." */
const GOAL: Topics = [1, 0.35, 0.25, 0, 0.1, 0];

export const PAGES = ['shoes', 'refund', 'account', 'story', 'sizes'] as const;
export type Page = (typeof PAGES)[number];

/** What the words of each link make people think of. */
const VAGUE: Record<Page, Topics> = {
  shoes: [0.05, 0.05, 0.15, 0.6, 0.05, 0.4], // Discover
  refund: [0.06, 0.08, 0.4, 0.45, 0.05, 0.4], // Solutions
  account: [0.08, 0.2, 0.1, 0, 0.8, 0.1], // My space
  story: [0, 0, 0.15, 0.1, 0, 0.9], // About
  sizes: [0.15, 0.1, 0.55, 0.2, 0.1, 0.35], // Resources
};
const CLEAR: Record<Page, Topics> = {
  shoes: [0, 0.1, 0, 1, 0, 0], // All shoes
  refund: [1, 0.35, 0.15, 0, 0, 0], // Refunds and returns
  account: [0, 0.1, 0.05, 0, 1, 0], // Password and address
  story: [0, 0, 0, 0, 0, 1], // Our story
  sizes: [0, 0.05, 0.35, 0.8, 0, 0], // Sizes and shoe care
};

function smell(a: Topics, b: Topics): number {
  let dot = 0;
  let aa = 0;
  let bb = 0;
  for (const [i, x] of a.entries()) {
    const y = b[i] ?? 0;
    dot += x * y;
    aa += x * x;
    bb += y * y;
  }
  return dot / Math.sqrt(aa * bb);
}

/** The pages somebody opens, strongest smell first, until the money turns up. */
export function walk(labels: 'vague' | 'clear'): Page[] {
  const table = labels === 'vague' ? VAGUE : CLEAR;
  const byScent = [...PAGES].sort((a, b) => smell(GOAL, table[b]) - smell(GOAL, table[a]));
  return byScent.slice(0, byScent.indexOf('refund') + 1);
}
