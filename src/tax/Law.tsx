import { useState } from "preact/hooks";
import tax from "../data/tax.json";
import { ringgit } from "./ringgit";
import css from "./Law.module.css";

const entries = [tax.self, ...tax.reliefs];
/** The words that set the limit: "RM2,500", or "two thousand five hundred ringgit". */
const LIMIT = /RM[\d,]*\d|(?:one|two|three|four|seven|eight|nine) thousand(?: five hundred)? ringgit/;

export default function Law() {
  const [at, setAt] = useState(1);
  const entry = entries[at] ?? tax.self;
  const [limit = ""] = LIMIT.exec(entry.quote) ?? [];
  const [before = "", ...after] = limit ? entry.quote.split(limit) : [entry.quote];

  return (
    <div class={css.law}>
      <div class={css.tabs} role="group" aria-label="Relief">
        {entries.map(({ slug, name }, i) => (
          <button key={slug} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>
            {name}
          </button>
        ))}
      </div>
      <figure key={entry.slug}>
        <p class={css.cap}>{ringgit(entry.cap)}</p>
        <blockquote class={entry.quote.length > 260 ? css.long : ""}>
          “{before}
          {limit && <mark>{limit}</mark>}
          {after.join(limit)}”
        </blockquote>
        <figcaption>
          {entry.law}.{" "}
          <a href={entry.url}>{entry.title}</a>
        </figcaption>
      </figure>
    </div>
  );
}
