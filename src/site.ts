/** The pages, their metadata and llms.txt all read from here so they can't disagree. */
export const name = "stacks.accountants";
export const tagline = "Open source tools for accounting, tax and audit";
export const statement = "Built for accountants, by an accountant and technologist.";
export const repository = "https://github.com/stacks-accountants/stacks.accountants";

export type FieldId = "accounting" | "tax" | "audit";
export interface Field {
  id: FieldId;
  name: string;
  line: string;
  summary: string;
  /** The page's own colour, for the browser's toolbar. */
  color: string;
}
export const fields: Field[] = [
  {
    id: "accounting",
    name: "Accounting",
    line: "Close the books.",
    summary: "Open source tools for bookkeeping and the month-end close. They run in your browser, on your own books.",
    color: "#1a1919",
  },
  {
    id: "tax",
    name: "Tax",
    line: "File the return.",
    summary: "Open source tax relief calculator for Malaysia, with every limit quoted from its source.",
    color: "#2f62d9",
  },
  {
    id: "audit",
    name: "Audit",
    line: "Sign the opinion.",
    summary: "Open source tools for external auditors: materiality, journal testing, sampling and the audit opinion. They run in your browser.",
    color: "#ffffff",
  },
];
export const field = (id: FieldId): Field => {
  const found = fields.find((candidate) => candidate.id === id);
  if (!found) throw new Error(`No field called ${id}`);
  return found;
};
