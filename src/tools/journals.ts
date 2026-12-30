/** Picks journal entries worth reading, using the traits ISA 240 lists for fraudulent ones: rarely
    used accounts, people who rarely post, entries made after the period closed, entries with little
    explanation, and round amounts. A flag is a reason to look, never a finding. */

export interface Journal {
  /** The day it was posted, YYYY-MM-DD. */
  date: string;
  by: string;
  account: string;
  text: string;
  sen: number;
}
export type Trait = "late" | "bare" | "account" | "person" | "round";
export interface Flagged {
  index: number;
  traits: Trait[];
}

/** Posted this many times or fewer in the whole period counts as rare. */
const RARE = 2;
/** Whole thousands of ringgit. */
const ROUND = 100_000;

const tally = (values: readonly string[]) => {
  const counts = new Map<string, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return counts;
};

/** The flagged entries, those with the most traits first. */
export function flagJournals(journals: readonly Journal[], periodEnd: string, wanted: readonly Trait[]): Flagged[] {
  const people = tally(journals.map(({ by }) => by));
  const accounts = tally(journals.map(({ account }) => account));
  const has: Record<Trait, (entry: Journal) => boolean> = {
    late: ({ date }) => date > periodEnd,
    bare: ({ text }) => text.replace(/[^\p{L}]/gu, "").length < 4,
    account: ({ account }) => (accounts.get(account) ?? 0) <= RARE,
    person: ({ by }) => (people.get(by) ?? 0) <= RARE,
    round: ({ sen }) => sen !== 0 && sen % ROUND === 0,
  };
  return journals
    .map((entry, index) => ({ index, traits: wanted.filter((trait) => has[trait](entry)) }))
    .filter(({ traits }) => traits.length > 0)
    .sort((a, b) => b.traits.length - a.traits.length || a.index - b.index);
}

/** Reads rows of "2026-12-31, Aina, Revenue, Year-end sales, 80000.00", as CSV or spreadsheet cells. */
export function parseJournals(text: string): Journal[] {
  return text
    .split(/\r?\n/)
    .filter((row) => row.trim())
    .flatMap((row, at): Journal[] => {
      const cells = row.includes("\t") ? row.split("\t") : (row.match(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g) ?? []).slice(0, 5);
      const [date = "", by = "", account = "", words = "", amount = ""] = cells.map((cell) =>
        cell.replace(/,$/, "").trim().replace(/^"|"$/g, "").replaceAll('""', '"'),
      );
      const size = Number(amount.replace(/[(),\s-]|RM/gi, ""));
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || amount === "" || Number.isNaN(size)) {
        if (at === 0) return []; // A heading row.
        throw new Error(`Row ${at + 1} isn’t “date, posted by, account, description, amount”: ${row.trim().slice(0, 60)}`);
      }
      return [{ date, by, account, text: words, sen: Math.round(size * 100) * (/^\s*[(-]/.test(amount) ? -1 : 1) }];
    });
}
