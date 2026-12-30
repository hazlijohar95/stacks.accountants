import { statement, type Amount } from "./spending";
import css from "./Workbench.module.css";

export const money = (sen: number) => (sen / 100).toLocaleString("en-MY", { minimumFractionDigits: 2 });

export function AmountList({ title, amounts }: { title: string; amounts: Amount[] }) {
  return (
    <div class={css.list}>
      <p>{title}</p>
      <ul>
        {amounts.map(({ name, sen, page }, i) => (
          <li key={i}>
            <span title={name}>{name}</span>
            {page ? <a href={`${statement.url}#page=${page}`}>p. {page}</a> : <span />}
            <span class="mono">{money(sen)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
