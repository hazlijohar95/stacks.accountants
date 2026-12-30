/** Personal income tax for a resident individual, in ringgit. Rates and limits come from the caller. */

export interface Band {
  from_rm: number;
  to_rm: number | null;
  rate_percent: number;
}
export interface Rates {
  bands: readonly Band[];
  self: { cap: number };
  /** Taken off the tax when chargeable income is no more than upTo. */
  rebate: { rm: number; upTo: number };
}
export interface TaxResult {
  chargeable: number;
  tax: number;
}

export function taxOn(chargeable: number, bands: readonly Band[]): number {
  return bands.reduce((sum, { from_rm, to_rm, rate_percent }) => {
    const inBand = Math.min(chargeable, to_rm ?? Infinity) - from_rm;
    return inBand > 0 ? sum + (inBand * rate_percent) / 100 : sum;
  }, 0);
}

/** claims: amounts already held to their limits, on top of the relief everyone gets. */
export function assess(income: number, claims: readonly number[], { bands, self, rebate }: Rates): TaxResult {
  const chargeable = Math.max(0, income - self.cap - claims.reduce((sum, claim) => sum + claim, 0));
  const charged = taxOn(chargeable, bands);
  const tax = chargeable <= rebate.upTo ? Math.max(0, charged - rebate.rm) : charged;
  return { chargeable, tax };
}
