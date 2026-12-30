import { useState } from "preact/hooks";
import { spread } from "../tools/prepaid";
import { money } from "./money";
import css from "./Prepaid.module.css";

const START = "2026-12";
const name = (month: string, style: "short" | "long" = "short") =>
  new Date(`${month}-01`).toLocaleDateString("en-GB", { month: style, year: style === "long" ? "numeric" : undefined, timeZone: "UTC" });

/** Pick a cost and a term. Each bar is a month's share; the line above them is what stays prepaid. */
export default function Prepaid() {
  const [ringgit, setRinggit] = useState("19500");
  const [months, setMonths] = useState(12);
  const [chosen, setChosen] = useState(0);
  const sen = Math.round(Number(ringgit) * 100);
  const valid = sen > 0 && sen < 1e12;
  const portions = valid ? spread(sen, months, START) : [];
  const portion = portions[Math.min(chosen, months - 1)];

  return (
    <div class={css.prepaid}>
      <div class={css.row}>
        <span class={css.icon} aria-hidden="true" />
        <span>Annual software</span>
        <label>
          <span class="hidden">Amount in ringgit</span>RM
          <input
            type="number"
            min={1}
            inputMode="decimal"
            value={ringgit}
            onInput={(event) => setRinggit(event.currentTarget.value)}
          />
        </label>
      </div>
      <div class={css.schedule}>
        <div class={css.terms} role="group" aria-label="Months it covers">
          {[3, 6, 12, 24].map((term) => (
            <button key={term} type="button" aria-pressed={term === months} onClick={() => setMonths(term)}>
              {term} months
            </button>
          ))}
        </div>
        <div class={css.bars}>
          {portions.map(({ month, left }, i) => (
            <button
              key={month}
              type="button"
              aria-pressed={i === Math.min(chosen, months - 1)}
              aria-label={`${name(month, "long")}: RM ${money(left)} still prepaid`}
              onClick={() => setChosen(i)}
              onPointerEnter={() => setChosen(i)}
            >
              <i style={{ height: `${Math.max(3, (left / sen) * 100)}%` }} />
              {(months < 24 || i % 3 === 0) && <span>{name(month)}</span>}
            </button>
          ))}
        </div>
        <p aria-live="polite">
          {portion ? (
            <>
              <span>{name(portion.month, "long")}</span>
              <span>Expense <b class="mono">{money(portion.sen)}</b></span>
              <span>Still prepaid <b class="mono">{money(portion.left)}</b></span>
            </>
          ) : (
            "Enter an amount above zero."
          )}
        </p>
      </div>
    </div>
  );
}
