/** First-digit test. Natural money figures start with a 1 far more often than a 9 (Benford's law);
    invented ones usually don't. */

export interface DigitCount {
  digit: number;
  count: number;
  share: number;
  /** The share Benford's law predicts: log10(1 + 1/d). */
  expected: number;
}
export type Verdict = "fits" | "marginal" | "off";
export interface FirstDigits {
  total: number;
  digits: DigitCount[];
  /** Mean absolute deviation: the average gap between share and expected. */
  mad: number;
  verdict: Verdict;
}

export const expectedShare = (digit: number) => Math.log10(1 + 1 / digit);

export function firstDigit(amount: number): number | null {
  if (!Number.isFinite(amount) || amount === 0) return null;
  return Number(Math.abs(amount).toExponential()[0]);
}

/** Nigrini's first-digit limits (2012, p. 160): marginal above 0.012, no conformity above 0.015. */
export function verdictFor(mad: number): Verdict {
  if (mad > 0.015) return "off";
  return mad > 0.012 ? "marginal" : "fits";
}

export function firstDigits(amounts: readonly number[]): FirstDigits {
  const counts = new Array<number>(10).fill(0);
  let total = 0;
  for (const amount of amounts) {
    const digit = firstDigit(amount);
    if (digit === null) continue;
    counts[digit] = (counts[digit] ?? 0) + 1;
    total += 1;
  }
  const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => {
    const count = counts[digit] ?? 0;
    return { digit, count, share: total ? count / total : 0, expected: expectedShare(digit) };
  });
  const mad = digits.reduce((sum, { share, expected }) => sum + Math.abs(share - expected), 0) / 9;
  return { total, digits, mad, verdict: verdictFor(mad) };
}

/** Reads amounts out of pasted text: 1,250.00, RM 300, (45.10) and -7 all count, one or many a line. */
export function parseAmounts(text: string): number[] {
  const found = text.match(/\(?-?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?\)?/g) ?? [];
  return found
    .map((raw) => Number(raw.replace(/[(),]/g, "")) * (raw.startsWith("(") && raw.endsWith(")") ? -1 : 1))
    .filter((amount) => amount !== 0);
}
