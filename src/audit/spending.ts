import rows from "../data/spending.json";
import { firstDigits } from "../tools/first-digits";

export interface Amount {
  /** Whole sen. */
  sen: number;
  name: string;
  /** The page of the statement it is printed on. */
  page?: number;
}
export const statement = {
  title: "Malaysia’s 2020 federal statement",
  url: "https://www.anm.gov.my/images/JANM/Webmaster/BPOPA/Penyata-Kewangan/2020_PENYATA_KEWANGAN_KERAJAAN_PERSEKUTUAN.pdf",
};
export const spending: Amount[] = rows.map(([page, vote, activity, object, sen]) => ({
  sen: Number(sen),
  name: `${vote} ${activity}: ${object}`,
  page: Number(page),
}));
export const spendingDigits = firstDigits(spending.map(({ sen }) => sen));
