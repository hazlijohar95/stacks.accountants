import { repository, type FieldId } from "./site";

/** Every tool the site lists. Only tools made for stacks belong here. */
export interface Tool {
  field: FieldId;
  name: string;
  line: string;
  source: string;
  live: string;
}

const code = (file: string) => `${repository}/blob/master/src/tools/${file}`;

export const library = {
  reconcile: {
    field: "accounting",
    name: "Bank reconciliation",
    line: "Matches a statement to a ledger and explains every ringgit of the difference.",
    source: code("reconcile.ts"),
    live: "/accounting#reconcile",
  },
  coding: {
    field: "accounting",
    name: "Transaction coder",
    line: "Turns a line of plain words into a journal entry, and says which word decided it.",
    source: code("coding.ts"),
    live: "/accounting#code",
  },
  prepaid: {
    field: "accounting",
    name: "Prepaid spreader",
    line: "Spreads a cost over the months it covers, down to the last sen.",
    source: code("prepaid.ts"),
    live: "/accounting#prepaid",
  },
  relief: {
    field: "tax",
    name: "Tax relief calculator",
    line: "Shows what each relief does to a Malaysian resident’s personal tax, with its limit quoted from the source.",
    source: code("relief.ts"),
    live: "/tax#app",
  },
  materiality: {
    field: "audit",
    name: "Materiality",
    line: "Sets overall, performance and clearly trivial amounts from a benchmark you choose.",
    source: code("materiality.ts"),
    live: "/audit#plan",
  },
  journals: {
    field: "audit",
    name: "Journal reader",
    line: "Reads every journal entry and picks out the ones with the traits ISA 240 warns about.",
    source: code("journals.ts"),
    live: "/audit#journals",
  },
  firstDigits: {
    field: "audit",
    name: "First-digit test",
    line: "Checks a list of amounts against Benford’s law.",
    source: code("first-digits.ts"),
    live: "/audit#digits",
  },
  sample: {
    field: "audit",
    name: "Sample picker",
    line: "Monetary unit sampling. The same seed always picks the same sample, and errors are projected to the rest.",
    source: code("sample.ts"),
    live: "/audit#sample",
  },
  opinion: {
    field: "audit",
    name: "Opinion finder",
    line: "Weighs uncorrected misstatements against materiality and shows which audit opinion fits.",
    source: code("opinion.ts"),
    live: "/audit#report",
  },
} as const satisfies Record<string, Tool>;

export const tools: Tool[] = Object.values(library);
