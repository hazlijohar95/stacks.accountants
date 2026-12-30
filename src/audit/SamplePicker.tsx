import { useMemo, useState } from "preact/hooks";
import { sampleByValue } from "../tools/sample";
import { AmountList, money } from "./AmountList";
import type { Amount } from "./spending";
import css from "./Workbench.module.css";

const whole = (sen: number) => `RM ${Math.round(sen / 100).toLocaleString("en-MY")}`;
const quoted = (text: string | number) => `"${String(text).replaceAll('"', '""')}"`;

export default function SamplePicker({ amounts }: { amounts: Amount[] }) {
  /** Tolerable misstatement, as a percentage of the total. */
  const [tolerable, setTolerable] = useState(2);
  const [confidence, setConfidence] = useState(0.95);
  const [seed, setSeed] = useState("2020");

  const usable = useMemo(() => amounts.filter(({ sen }) => sen > 0), [amounts]);
  const total = useMemo(() => usable.reduce((sum, { sen }) => sum + sen, 0), [usable]);
  const limit = (total * tolerable) / 100;
  const sample = useMemo(
    () => (limit >= 100 ? sampleByValue(usable.map(({ sen }) => sen), { tolerable: limit, confidence, seed }) : null),
    [usable, limit, confidence, seed],
  );
  const picked = (sample?.picks ?? []).flatMap(({ index, hits }) => {
    const amount = usable[index];
    return amount ? [{ ...amount, index, hits }] : [];
  });
  const covered = picked.reduce((sum, { sen }) => sum + sen, 0);

  const download = () => {
    const rows = picked.map(({ index, name, page, sen, hits }) =>
      [index + 1, quoted(name), page ?? "", (sen / 100).toFixed(2), hits].join(","),
    );
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([["line,name,page,amount,hits", ...rows].join("\n")], { type: "text/csv" }));
    link.download = "sample.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };

  return (
    <section class={css.test} id="sample">
      <div class={css.about}>
        <h3>Sample picker</h3>
        <p>
          Every ringgit has the same chance of being picked, so big items rarely slip through. Keep the seed in your
          workpaper and anyone can draw the same sample.
        </p>
        <label class={css.slider}>
          <span>
            Tolerable misstatement <output class="mono">{tolerable.toFixed(1)}%</output>
          </span>
          <input
            type="range"
            min={0.5}
            max={10}
            step={0.5}
            value={tolerable}
            style={`--at:${(tolerable - 0.5) / 9.5}`}
            onInput={(event) => setTolerable(event.currentTarget.valueAsNumber)}
          />
        </label>
        <div class={css.pair}>
          <label>
            Confidence
            <select value={String(confidence)} onChange={(event) => setConfidence(Number(event.currentTarget.value))}>
              <option value="0.9">90%</option>
              <option value="0.95">95%</option>
              <option value="0.99">99%</option>
            </select>
          </label>
          <label>
            Seed
            <input class="mono" value={seed} maxLength={40} onInput={(event) => setSeed(event.currentTarget.value)} />
          </label>
        </div>
      </div>

      <div class={css.panel}>
        {sample ? (
          <>
            <dl class={css.figures}>
              <div><dt>Items to test</dt><dd>{picked.length.toLocaleString("en-MY")}</dd></div>
              <div><dt>Of the value</dt><dd>{((covered / total) * 100).toFixed(0)}%</dd></div>
              <div><dt>One pick every</dt><dd>{whole(sample.interval)}</dd></div>
            </dl>
            <Strip amounts={usable} total={total} picks={new Set(sample.picks.map(({ index }) => index))} />
            <AmountList
              title="The largest five it picked:"
              amounts={[...picked].sort((a, b) => b.sen - a.sen).slice(0, 5)}
            />
            <button type="button" class={css.download} onClick={download}>
              Download all {picked.length.toLocaleString("en-MY")} as CSV
            </button>
            <p class={css.hint}>
              Assumes you expect no misstatement. Population RM {money(total)}, credits left out.
            </p>
          </>
        ) : (
          <p class={css.hint}>Paste some amounts above to draw a sample.</p>
        )}
      </div>
    </section>
  );
}

/** The whole population end to end, each item as wide as its value, with the picked ones filled. */
function Strip({ amounts, total, picks }: { amounts: Amount[]; total: number; picks: Set<number> }) {
  let at = 0;
  let path = "";
  amounts.forEach(({ sen }, i) => {
    const width = (sen / total) * 1000;
    if (picks.has(i)) path += `M${at.toFixed(2)} 0h${Math.max(0.6, width - 0.4).toFixed(2)}v40H${at.toFixed(2)}z`;
    at += width;
  });
  return (
    <svg class={css.strip} viewBox="0 0 1000 40" preserveAspectRatio="none" role="img" aria-label="Where the picked items sit in the population">
      <path d={path} />
    </svg>
  );
}
