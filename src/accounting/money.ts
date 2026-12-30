/** Whole sen as 1,250.00, with a true minus sign. */
export const money = (sen: number) =>
  `${sen < 0 ? "−" : ""}${(Math.abs(sen) / 100).toLocaleString("en-MY", { minimumFractionDigits: 2 })}`;
