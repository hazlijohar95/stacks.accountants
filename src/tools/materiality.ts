/** Planning materiality, after ISA 320. The standard sets no percentages: they are the auditor's
    judgement, so every one of them is passed in. Amounts are whole sen. */

export interface Judgement {
  /** The figure users of the accounts care about most, such as profit before tax. */
  benchmark: number;
  /** Overall materiality, as a percentage of the benchmark. */
  percent: number;
  /** Performance materiality, as a percentage of overall materiality. */
  performance: number;
  /** The clearly trivial line, as a percentage of overall materiality. */
  trivial: number;
}
export interface Lines {
  overall: number;
  performance: number;
  trivial: number;
}

export function materiality({ benchmark, percent, performance, trivial }: Judgement): Lines {
  if (!(benchmark > 0)) throw new RangeError("Pick a benchmark above zero. A loss or a nil balance can’t carry one.");
  if (!(trivial > 0 && trivial < performance && performance < 100)) {
    throw new RangeError("Trivial must sit below performance materiality, and performance below overall.");
  }
  // Rounded down, so no line is ever looser than the judgement behind it.
  const share = (of: number, part: number) => Math.floor((of * part) / 100);
  const overall = share(benchmark, percent);
  return { overall, performance: share(overall, performance), trivial: share(overall, trivial) };
}

/** Where one misstatement falls against the lines. Size only: nature can make a small one matter. */
export function weigh(sen: number, lines: Lines): "trivial" | "record" | "material" {
  const size = Math.abs(sen);
  if (size < lines.trivial) return "trivial";
  return size > lines.overall ? "material" : "record";
}

/** Whether what was left uncorrected is material by size, one by one or taken together (ISA 450). */
export function leftOver(misstatements: readonly number[], lines: Lines): { net: number; material: boolean } {
  const net = misstatements.reduce((sum, sen) => sum + sen, 0);
  return { net, material: [net, ...misstatements].some((sen) => weigh(sen, lines) === "material") };
}
