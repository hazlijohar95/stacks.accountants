import type { Line } from "../tools/reconcile";

/** A made-up month that shows each kind of difference once. Amounts are whole sen. */
export const statementLines: Line[] = [
  { date: "2026-11-02", text: "Invoice 1041", sen: 425000 },
  { date: "2026-11-04", text: "Office rent", sen: -280000 },
  { date: "2026-11-06", text: "Card sales", sen: 131240 },
  { date: "2026-11-11", text: "Courier", sen: -18650 },
  { date: "2026-11-14", text: "Invoice 1043", sen: 690000 },
  { date: "2026-11-25", text: "Payroll", sen: -845000 },
  { date: "2026-11-27", text: "Bank fee", sen: -1200 },
];
export const ledgerLines: Line[] = [
  { date: "2026-11-01", text: "Invoice 1041", sen: 425000 },
  { date: "2026-11-04", text: "Rent, November", sen: -280000 },
  { date: "2026-11-05", text: "Card sales", sen: 131240 },
  { date: "2026-11-10", text: "Courier", sen: -16850 },
  { date: "2026-11-13", text: "Invoice 1043", sen: 690000 },
  { date: "2026-11-25", text: "Payroll", sen: -845000 },
  { date: "2026-11-30", text: "Cheque 0087", sen: -127500 },
];
