import { useEffect, useMemo, useState } from "preact/hooks";
import { materiality, weigh } from "../tools/materiality";
import css from "./Materiality.module.css";
import panel from "./Panel.module.css";
import { client, setLines } from "./plan";
import { Slider } from "./Slider";

const benchmarks = [
  { id: "profit", name: "Profit before tax", why: "The usual start for a company run for profit. ISA 320 gives 5% as an example for a manufacturer.", percent: 5, min: 1, max: 10, step: 0.5 },
  { id: "revenue", name: "Revenue", why: "Steadier when profit swings or sits near zero. The standard’s 1% example is for a not-for-profit.", percent: 1, min: 0.25, max: 3, step: 0.25 },
  { id: "assets", name: "Total assets", why: "Worth a look when the balance sheet is the story, as it is for property and investment companies.", percent: 1, min: 0.25, max: 3, step: 0.25 },
] as const;
const verdicts = {
  trivial: { title: "Clearly trivial", means: "Too small to add up to anything. Leave it off the schedule." },
  record: { title: "Write it down", means: "Not material alone. It joins the list, because small errors add up." },
  material: { title: "Material", means: "Left uncorrected, this one changes your opinion." },
};
const ringgit = (sen: number) => Math.floor(sen / 100).toLocaleString("en-MY");
/** The scale runs to 1.5 times materiality, stretched at the low end so the trivial line can be seen. */
const REACH = 1.5;
const place = (share: number) => Math.sqrt(share / REACH) * 100;

export default function Materiality() {
  const [chosen, setChosen] = useState<(typeof benchmarks)[number]>(benchmarks[0]);
  const [figures, setFigures] = useState({ profit: client.profit / 100, revenue: client.revenue / 100, assets: client.assets / 100 });
  const [percent, setPercent] = useState<number>(chosen.percent);
  const [performance, setPerformance] = useState(75);
  const [trivial, setTrivial] = useState(5);
  const [at, setAt] = useState(52);

  const figure = figures[chosen.id];
  const lines = useMemo(
    () => (figure >= 1 ? materiality({ benchmark: Math.round(figure * 100), percent, performance, trivial }) : null),
    [figure, percent, performance, trivial],
  );
  useEffect(() => {
    if (lines) setLines(lines);
  }, [lines]);
  const error = lines ? Math.round((at / 100) ** 2 * REACH * lines.overall) : 0;
  const verdict = lines ? verdicts[weigh(error, lines)] : null;

  return (
    <div class={panel.split}>
      <div class={panel.ground}>
        <div class={`${panel.sheet} ${css.sheet}`}>
          <label class={css.figure}>
            <span>{chosen.name} <small>{client.name}, an invented client</small></span>
            <span class={css.money}>
              RM
              <input
                class="mono"
                inputMode="numeric"
                value={figure ? figure.toLocaleString("en-MY") : ""}
                onInput={(event) => {
                  const typed = Number(event.currentTarget.value.replace(/\D/g, "").slice(0, 13));
                  setFigures({ ...figures, [chosen.id]: typed });
                }}
              />
            </span>
          </label>
          <div class={css.sliders}>
            <Slider label="Materiality" shown={`${percent}%`} min={chosen.min} max={chosen.max} step={chosen.step} value={percent} set={setPercent} />
            <Slider label="Performance" shown={`${performance}%`} min={50} max={90} step={5} value={performance} set={setPerformance} />
            <Slider label="Clearly trivial" shown={`${trivial}%`} min={1} max={10} step={1} value={trivial} set={setTrivial} />
          </div>
          {lines && verdict ? (
            <>
              <dl class={css.lines}>
                <div><dt>Materiality</dt><dd>{ringgit(lines.overall)}</dd></div>
                <div><dt>Performance materiality</dt><dd>{ringgit(lines.performance)}</dd></div>
                <div><dt>Clearly trivial below</dt><dd>{ringgit(lines.trivial)}</dd></div>
              </dl>
              <div class={css.test} style={`--trivial:${place(trivial / 100)}%;--performance:${place(performance / 100)}%;--overall:${place(1)}%`}>
                <label>
                  <span>
                    Slide an error of <b class="mono">RM {ringgit(error)}</b>
                  </span>
                  <span class={css.scale}>
                    <i /><i /><i />
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={0.5}
                      value={at}
                      aria-valuetext={`RM ${ringgit(error)}, ${verdict.title}`}
                      onInput={(event) => setAt(event.currentTarget.valueAsNumber)}
                    />
                  </span>
                </label>
                <p aria-live="polite"><strong>{verdict.title}</strong> {verdict.means}</p>
              </div>
            </>
          ) : (
            <p class={css.empty}>Type a figure above zero. A loss can’t carry a percentage, so pick revenue or total assets instead.</p>
          )}
        </div>
      </div>
      <div class={panel.options} role="group" aria-label="Benchmark">
        {benchmarks.map((benchmark) => (
          <button
            key={benchmark.id}
            type="button"
            class={panel.option}
            aria-pressed={benchmark.id === chosen.id}
            onClick={() => {
              setChosen(benchmark);
              setPercent(benchmark.percent);
            }}
          >
            <b>{benchmark.name}</b>
            <span>{benchmark.why}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
