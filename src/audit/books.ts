/** A year of journal entries for the invented client, always the same ones. */
import type { Journal } from "../tools/journals";
import { client } from "./plan";

const people = ["Aina", "Wei Ming", "Priya", "Farid"];
const usual = [
  ["Sales", "Daily sales summary"], ["Cost of sales", "Raw materials used"], ["Wages", "Factory payroll"],
  ["Electricity", "TNB monthly bill"], ["Freight", "Delivery to customer"], ["Repairs", "Machine servicing"],
  ["Depreciation", "Monthly depreciation"], ["Rent", "Warehouse rent"], ["Insurance", "Prepaid insurance released"],
] as const;
const odd: Journal[] = [
  { date: "2027-01-09", by: "S. Contractor", account: "Sundry income", text: "adj", sen: 48_000_000 },
  { date: "2026-12-31", by: "Director", account: "Sales", text: "", sen: 32_000_000 },
  { date: "2027-01-06", by: "Farid", account: "Sales", text: "Year-end top-up", sen: 15_000_000 },
  { date: "2026-12-30", by: "S. Contractor", account: "Goodwill", text: "Reclass from repairs", sen: 9_426_115 },
  { date: "2027-01-04", by: "Wei Ming", account: "Accruals", text: "December audit fee", sen: 4_250_000 },
  { date: "2026-08-18", by: "Priya", account: "Sundry income", text: "-", sen: 731_840 },
  { date: "2026-10-02", by: "Aina", account: "Repairs", text: "Roof, stage payment", sen: 2_000_000 },
  { date: "2026-05-21", by: "Farid", account: "Freight", text: "?", sen: 118_265 },
];
const COUNT = 324;
/** A small, fixed run of numbers from 0 up to 1. */
let state = 7;
const next = () => (state = (state * 48271) % 2147483647) / 2147483647;
const firstDay = Date.parse(`${client.yearEnd.slice(0, 4)}-01-01`);

export const entries: Journal[] = [
  ...Array.from({ length: COUNT - odd.length }, (): Journal => {
    const [account, text] = usual[Math.floor(next() * usual.length)] ?? usual[0];
    const day = Math.floor(next() * 365);
    return {
      date: new Date(firstDay + day * 86_400_000).toISOString().slice(0, 10),
      by: people[Math.floor(next() * people.length)] ?? "Aina",
      account,
      text,
      // Never a whole thousand.
      sen: Math.floor(next() ** 3 * 9_000_000) * 10 + 15_005,
    };
  }),
  ...odd,
].sort((a, b) => a.date.localeCompare(b.date));
