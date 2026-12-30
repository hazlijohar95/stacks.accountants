/** What the errors in a monetary unit sample say about everything you didn't test. ISA 530 asks
    the auditor to project misstatements found in a sample to the population. Whole sen. */
import { confidenceFactor } from "./sample.ts";

export interface Finding {
  /** What the books say. */
  book: number;
  /** What it should have been. Overstatements only: test understatements separately. */
  audited: number;
}
export interface Projection {
  /** The best estimate of misstatement in the population. */
  projected: number;
  /** The most it is likely to be, at the confidence asked for. */
  upper: number;
}

/** The mean at which a Poisson count of `errors` or fewer has a chance of 1 − confidence. */
export function poissonFactor(errors: number, confidence: number): number {
  if (errors === 0) return confidenceFactor(confidence);
  const chance = (mean: number) => {
    let term = Math.exp(-mean);
    let sum = term;
    for (let k = 1; k <= errors; k++) sum += term *= mean / k;
    return sum;
  };
  let [low, high] = [0, 1];
  while (chance(high) > 1 - confidence) high *= 2;
  for (let i = 0; i < 60; i++) {
    const middle = (low + high) / 2;
    if (chance(middle) > 1 - confidence) low = middle;
    else high = middle;
  }
  return high;
}

export function project(findings: readonly Finding[], options: { interval: number; confidence: number }): Projection {
  const { interval, confidence } = options;
  let known = 0;
  const taints: number[] = [];
  for (const { book, audited } of findings) {
    if (!(book > 0) || audited > book) throw new RangeError("Each finding must be an overstatement of a positive amount.");
    // An item as big as the interval is always picked, so its error is known and stands for nothing else.
    if (book >= interval) known += book - audited;
    else if (audited < book) taints.push((book - audited) / book);
  }
  taints.sort((a, b) => b - a);
  const projected = known + taints.reduce((sum, taint) => sum + taint * interval, 0);
  const upper = taints.reduce(
    (sum, taint, i) => sum + taint * interval * (poissonFactor(i + 1, confidence) - poissonFactor(i, confidence)),
    known + interval * poissonFactor(0, confidence),
  );
  return { projected: Math.round(projected), upper: Math.round(upper) };
}
