/** Turns "Grab to client RM 23.40" into a journal entry. Plain word rules, so you can see why. */

export interface Entry {
  text: string;
  /** Whole sen, always positive. */
  sen: number;
  debit: string;
  credit: string;
  /** The word that decided it, or null when nothing matched. */
  because: string | null;
}

/** First match wins, so the more particular words come first. */
const rules: { account: string; income?: true; words: string[] }[] = [
  { account: "Sales", income: true, words: ["received", "customer paid", "sales", "deposit from"] },
  { account: "Bank charges", words: ["bank fee", "bank charge", "service charge", "transfer fee"] },
  { account: "Staff costs", words: ["payroll", "salary", "salaries", "wages", "bonus", "epf", "socso"] },
  { account: "Rent", words: ["rent", "rental"] },
  { account: "Travel", words: ["grab", "taxi", "toll", "petrol", "parking", "flight", "hotel", "train", "mileage"] },
  { account: "Meals and entertainment", words: ["lunch", "dinner", "coffee", "kopi", "meal", "restaurant", "catering"] },
  { account: "Software", words: ["software", "subscription", "hosting", "domain", "licence", "license"] },
  { account: "Utilities", words: ["electricity", "water", "internet", "phone", "wifi"] },
  { account: "Office supplies", words: ["stationery", "paper", "printer", "toner", "supplies"] },
  { account: "Postage and courier", words: ["courier", "postage", "delivery"] },
  { account: "Insurance", words: ["insurance", "takaful"] },
  { account: "Marketing", words: ["ads", "advert", "advertising", "marketing", "banner"] },
];

export function codeLine(input: string): Entry | null {
  const amounts = [...input.matchAll(/(rm\s*)?(\d[\d,]*(?:\.\d{1,2})?)/gi)];
  // "Invoice 1041 RM 500": the one marked RM is the money, otherwise the last number is.
  const amount = amounts.find(([, marked]) => marked) ?? amounts.at(-1);
  const sen = Math.round(Number(amount?.[2]?.replaceAll(",", "")) * 100);
  if (!amount || !(sen > 0)) return null;
  const text = `${input.slice(0, amount.index)}${input.slice(amount.index + amount[0].length)}`.replace(/\s+/g, " ").trim();
  for (const { account, income, words } of rules) {
    const because = words.find((word) => new RegExp(`\\b${word}\\b`, "i").test(text));
    if (because) return { text, sen, because, ...(income ? { debit: "Bank", credit: account } : { debit: account, credit: "Bank" }) };
  }
  return { text, sen, debit: "Suspense", credit: "Bank", because: null };
}
