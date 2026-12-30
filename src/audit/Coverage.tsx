import { useMemo, useState } from "preact/hooks";
import { sampleByValue } from "../tools/sample";
import { spending } from "./spending";
import css from "./Coverage.module.css";

const amounts = spending.map(({ sen }) => sen).filter((sen) => sen > 0);
const total = amounts.reduce((sum, sen) => sum + sen, 0);
const levels = [0.9, 0.95, 0.99];
const plans = [
  { name: "Tight", limit: 0.5, line: "for high risk" },
  { name: "Firm", limit: 1, line: "for a first year" },
  { name: "Usual", limit: 2, line: "for a steady client" },
  { name: "Light", limit: 5, line: "for low risk" },
];

/** What each tolerable misstatement costs you in items to test, worked out on the real spending lines. */
export default function Coverage() {
  const [confidence, setConfidence] = useState(0.95);
  const rows = useMemo(
    () =>
      plans.map((plan) => {
        const { picks } = sampleByValue(amounts, { tolerable: (total * plan.limit) / 100, confidence, seed: "2020" });
        const value = picks.reduce((sum, { index }) => sum + (amounts[index] ?? 0), 0);
        return { ...plan, items: picks.length, share: value / total };
      }),
    [confidence],
  );
  return (
    <div class={css.coverage}>
      <div class={css.tabs} role="group" aria-label="Confidence">
        {levels.map((level) => (
          <button key={level} type="button" aria-pressed={level === confidence} onClick={() => setConfidence(level)}>
            {level * 100}% sure
          </button>
        ))}
      </div>
      <ul>
        {rows.map(({ name, line, limit, items, share }) => (
          <li key={name}>
            <h3>{name}</h3>
            <p>{line}</p>
            <strong key={items}>{items.toLocaleString("en-MY")}</strong> <span>items to test</span>
            <div class={css.dots} aria-hidden="true">
              {Array.from({ length: 60 }, (_, i) => (
                <i key={i} class={i < share * 60 ? css.on : ""} style={{ transitionDelay: `${i * 6}ms` }} />
              ))}
            </div>
            <dl>
              <div><dt>Money covered</dt><dd>{Math.round(share * 100)}%</dd></div>
              <div><dt>Error you’d accept</dt><dd>{limit}%</dd></div>
            </dl>
          </li>
        ))}
      </ul>
    </div>
  );
}
