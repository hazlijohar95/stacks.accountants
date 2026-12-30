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
  relief: {
    field: "tax",
    name: "Tax relief calculator",
    line: "Shows what each relief does to a Malaysian resident’s personal tax, with its limit quoted from the source.",
    source: code("relief.ts"),
    live: "/tax#wallet",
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
    line: "Monetary unit sampling. The same seed always picks the same sample.",
    source: code("sample.ts"),
    live: "/audit#sample",
  },
} as const satisfies Record<string, Tool>;

export const tools: Tool[] = Object.values(library);
