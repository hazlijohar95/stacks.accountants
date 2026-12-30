/** Spreads a cost over the months it covers. The parts always add up to the whole, to the sen. */

export interface Portion {
  /** Like 2026-12. */
  month: string;
  sen: number;
  /** What is still prepaid after this month. */
  left: number;
}

export function spread(sen: number, months: number, from: string): Portion[] {
  if (!Number.isInteger(sen) || !Number.isInteger(months) || months < 1) throw new RangeError("Whole sen over at least one month.");
  const [year = NaN, month = NaN] = from.split("-").map(Number);
  const charged = (count: number) => Math.round((sen * count) / months);
  return Array.from({ length: months }, (_, i) => ({
    month: new Date(Date.UTC(year, month - 1 + i)).toISOString().slice(0, 7),
    sen: charged(i + 1) - charged(i),
    left: sen - charged(i + 1),
  }));
}
