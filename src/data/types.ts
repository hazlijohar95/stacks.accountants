/** [PDF page, vote, activity, kind of spending, actual spending in sen] */
export type SpendingLine = [page: number, vote: string, activity: string, object: string, sen: number];

export interface Relief {
  slug: string;
  name: string;
  /** The most that can be deducted, in ringgit. */
  cap: number;
  law: string;
  who: string;
  /** The source's own words, stating the limit. */
  quote: string;
  title: string;
  url: string;
  accessed: string;
}
