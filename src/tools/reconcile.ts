/** Bank reconciliation. Amounts are whole sen: money in is positive, money out is negative. */

export interface Line {
  date: string;
  text: string;
  sen: number;
}
export type Reason =
  /** On the statement but not in the ledger: post it. */
  | "post"
  /** In the ledger but not on the statement yet: carry it forward. */
  | "timing"
  /** On both, with two neighbouring digits swapped: correct the ledger. */
  | "swapped";
export interface Item {
  reason: Reason;
  bank?: number;
  ledger?: number;
  /** What the item explains of (bank balance - ledger balance). */
  sen: number;
}
export interface Reconciliation {
  pairs: [bank: number, ledger: number][];
  items: Item[];
  /** Bank total less ledger total. The items always add up to it. */
  difference: number;
}

const DAY = 86_400_000;
const daysApart = (a: Line, b: Line) => Math.abs(Date.parse(a.date) - Date.parse(b.date)) / DAY;

export function isSwapped(a: number, b: number): boolean {
  if (a === b || Math.sign(a) !== Math.sign(b)) return false;
  const [x, y] = [String(Math.abs(a)), String(Math.abs(b))];
  if (x.length !== y.length) return false;
  const i = [...x].findIndex((digit, at) => digit !== y[at]);
  return x[i] === y[i + 1] && x[i + 1] === y[i] && x.slice(i + 2) === y.slice(i + 2);
}

/** Pairs lines one to one, closest dates first, never netting two lines against one. */
function pair(
  bank: readonly Line[],
  ledger: readonly Line[],
  within: number,
  agrees: (a: number, b: number) => boolean,
  taken: { bank: Set<number>; ledger: Set<number> },
): [number, number][] {
  return bank
    .flatMap((a, i) => ledger.map((b, j) => ({ i, j, days: daysApart(a, b), agrees: agrees(a.sen, b.sen) })))
    .filter((match) => match.agrees && match.days <= within)
    .sort((a, b) => a.days - b.days || a.i - b.i || a.j - b.j)
    .flatMap(({ i, j }): [number, number][] => {
      if (taken.bank.has(i) || taken.ledger.has(j)) return [];
      taken.bank.add(i);
      taken.ledger.add(j);
      return [[i, j]];
    })
    .sort((a, b) => a[0] - b[0]);
}

export function reconcile(bank: readonly Line[], ledger: readonly Line[], within = 5): Reconciliation {
  const taken = { bank: new Set<number>(), ledger: new Set<number>() };
  const pairs = pair(bank, ledger, within, (a, b) => a === b, taken);
  const swapped = pair(bank, ledger, within, isSwapped, taken);
  const total = (lines: readonly Line[]) => lines.reduce((sum, { sen }) => sum + sen, 0);
  const senOf = (lines: readonly Line[], at: number) => lines[at]?.sen ?? 0;
  return {
    pairs,
    items: [
      ...swapped.map(([i, j]): Item => ({ reason: "swapped", bank: i, ledger: j, sen: senOf(bank, i) - senOf(ledger, j) })),
      ...bank.flatMap(({ sen }, i): Item[] => (taken.bank.has(i) ? [] : [{ reason: "post", bank: i, sen }])),
      ...ledger.flatMap(({ sen }, j): Item[] => (taken.ledger.has(j) ? [] : [{ reason: "timing", ledger: j, sen: -sen }])),
    ],
    difference: total(bank) - total(ledger),
  };
}

/** Reads rows of "2026-11-04, Office rent, -2800.00", from a CSV file or copied spreadsheet cells. */
export function parseLines(text: string): Line[] {
  return text
    .split(/\r?\n/)
    .filter((row) => row.trim())
    .flatMap((row, at): Line[] => {
      const match = /^\s*"?(\d{4}-\d{2}-\d{2})"?\s*[,\t]\s*(.*?)\s*[,\t]\s*"?(\(?-?[\d,]+(?:\.\d{1,2})?\)?)"?\s*$/.exec(row);
      const [, date, text, amount] = match ?? [];
      if (!date || text === undefined || !amount || Number.isNaN(Date.parse(date))) {
        if (at === 0) return []; // A heading row.
        throw new Error(`Row ${at + 1} isn’t “date, description, amount”: ${row.trim().slice(0, 60)}`);
      }
      const size = Math.round(Number(amount.replace(/[(),-]/g, "")) * 100);
      return [{ date, text: text.replace(/^"|"$/g, ""), sen: /^[(-]/.test(amount) ? -size : size }];
    });
}
