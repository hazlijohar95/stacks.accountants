/** Monetary unit sampling: every ringgit has the same chance of being picked, so large items are
    picked more often. The same seed always gives the same sample. Amounts are whole sen. */

export interface Pick {
  index: number;
  /** How many selection points fell inside the item. */
  hits: number;
}
export interface Sample {
  interval: number;
  start: number;
  picks: Pick[];
}

/** The Poisson factor when no misstatement is expected: 3.0 at 95% confidence. */
export const confidenceFactor = (confidence: number) => -Math.log(1 - confidence);

/** A number from 0 up to 1, fixed by the seed (FNV-1a, then one round of mulberry32). */
export function seeded(seed: string): number {
  let hash = 0x811c9dc5;
  for (const char of seed) hash = Math.imul(hash ^ (char.codePointAt(0) ?? 0), 0x01000193);
  let t = (hash + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function sampleByValue(
  amounts: readonly number[],
  options: { tolerable: number; confidence: number; seed: string },
): Sample {
  const interval = Math.floor(options.tolerable / confidenceFactor(options.confidence));
  if (!(interval >= 1)) throw new RangeError("Tolerable misstatement must be above zero.");
  const start = Math.floor(seeded(options.seed) * interval) + 1;
  const picks: Pick[] = [];
  let next = start;
  let end = 0;
  amounts.forEach((amount, index) => {
    if (amount <= 0) return;
    end += amount;
    if (next > end) return;
    const hits = Math.floor((end - next) / interval) + 1;
    picks.push({ index, hits });
    next += hits * interval;
  });
  return { interval, start, picks };
}
