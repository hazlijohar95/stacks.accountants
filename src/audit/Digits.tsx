import { useMemo, useState } from "preact/hooks";
import { firstDigit, firstDigits, type Verdict } from "../tools/first-digits";
import { AmountList } from "./AmountList";
import type { Amount } from "./spending";
import css from "./Workbench.module.css";

const percent = (share: number) => `${(share * 100).toFixed(1)}%`;
const verdicts: Record<Verdict, { title: string; means: string }> = {
  fits: { title: "Looks natural", means: "The digits follow Benford’s law closely." },
  marginal: { title: "Borderline", means: "The digits are drifting from Benford’s law. Look at the tall bars." },
  off: { title: "Look closer", means: "The digits don’t follow Benford’s law. That is a reason to ask, not proof of anything." },
};
/** Made-up invoices that all sit just under an RM 5,000 approval limit. */
const invented = Array.from({ length: 300 }, (_, i): Amount => ({
  sen: 490000 + ((i * 3701) % 9900),
  name: `Invented invoice ${i + 1}`,
}));

export default function Digits({ amounts }: { amounts: Amount[] }) {
  const [added, setAdded] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const tested = useMemo(() => [...amounts, ...invented.slice(0, added)], [amounts, added]);
  const { digits, mad, verdict, total } = useMemo(() => firstDigits(tested.map(({ sen }) => sen)), [tested]);
  const ceiling = Math.max(0.36, ...digits.map(({ share }) => share));
  const height = (share: number) => `${(share / ceiling) * 100}%`;
  const starting = chosen === null ? [] : tested.filter(({ sen }) => firstDigit(sen) === chosen);

  return (
    <section class={css.test} id="digits">
      <div class={css.about}>
        <h3>First-digit test</h3>
        <p>
          In most sets of real money figures, about 30% start with a 1 and under 5% with a 9. People who invent figures rarely get that right.
        </p>
        <label class={css.slider}>
          <span>
            Slip in invoices just under RM 5,000 <output class="mono">{added}</output>
          </span>
          <input
            type="range"
            min={0}
            max={invented.length}
            step={10}
            value={added}
            style={`--at:${added / invented.length}`}
            onInput={(event) => setAdded(event.currentTarget.valueAsNumber)}
          />
        </label>
        {total > 0 && (
          <div class={css.verdict} data-verdict={verdict}>
            <p aria-live="polite">
              <strong>{verdicts[verdict].title}</strong>
              {verdicts[verdict].means}
            </p>
            <dl>
              <div><dt>Average gap</dt><dd class="mono">{mad.toFixed(4)}</dd></div>
              <div><dt>Limit</dt><dd class="mono">0.0150</dd></div>
              <div><dt>Amounts</dt><dd class="mono">{total.toLocaleString("en-MY")}</dd></div>
            </dl>
            {total < 300 && <p class={css.few}>Fewer than 300 amounts, so chance alone can move these bars.</p>}
          </div>
        )}
      </div>

      <div class={css.panel}>
        <p class={css.key}>
          <span><i class={css.keyBar} /> These figures</span>
          <span><i class={css.keyLine} /> Benford’s law</span>
        </p>
        <div class={css.chart}>
          {digits.map(({ digit, count, share, expected }) => (
            <button
              key={digit}
              type="button"
              aria-pressed={chosen === digit}
              aria-label={`Digit ${digit}: ${count} amounts, ${percent(share)}. Expected ${percent(expected)}. Show them.`}
              onClick={() => setChosen(chosen === digit ? null : digit)}
            >
              <span class={css.plot}>
                <span class={css.fill} style={{ height: height(share) }} />
                <span class={css.expected} style={{ bottom: height(expected) }} />
                <span class={css.tip}>
                  <b>{percent(share)}</b> of figures
                  <br />
                  {percent(expected)} expected
                </span>
              </span>
              <span class="mono">{digit}</span>
            </button>
          ))}
        </div>
        {chosen === null ? (
          <p class={css.hint}>Pick a bar to see its largest amounts.</p>
        ) : (
          <AmountList
            title={`${starting.length.toLocaleString("en-MY")} start with ${chosen}. The largest:`}
            amounts={starting.sort((a, b) => Math.abs(b.sen) - Math.abs(a.sen)).slice(0, 5)}
          />
        )}
      </div>
    </section>
  );
}
