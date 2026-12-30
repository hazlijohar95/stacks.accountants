/** Which audit opinion fits, after the table in ISA 705 (Revised), paragraph A1. */

export type Matter =
  | "none"
  /** The accounts are materially misstated. */
  | "misstated"
  /** The auditor couldn't get enough evidence. */
  | "noEvidence";
export type Opinion = "unmodified" | "qualified" | "adverse" | "disclaimer";

export function opinionFor(matter: Matter, pervasive: boolean): Opinion {
  if (matter === "none") return "unmodified";
  if (!pervasive) return "qualified";
  return matter === "misstated" ? "adverse" : "disclaimer";
}
