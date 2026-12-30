import { useMemo, useState } from "preact/hooks";
import { project } from "../tools/project";
import { Slider } from "./Slider";
import css from "./Findings.module.css";

interface Props {
  /** The picked items, in sen. */
  picked: number[];
  interval: number;
  confidence: number;
  tolerable: number;
}
const short = (sen: number) => {
  const amount = sen / 100;
  return `RM ${amount.toLocaleString("en-MY", amount >= 1e6 ? { notation: "compact", maximumFractionDigits: 1 } : { maximumFractionDigits: 0 })}`;
};

/** Supposes some of the sample was wrong, and says what that means for the rest. */
export function Findings({ picked, interval, confidence, tolerable }: Props) {
  const [wrong, setWrong] = useState(2);
  const [by, setBy] = useState(20);
  // Items as big as the interval are always picked, so their errors stand for nothing else.
  const small = useMemo(() => picked.filter((sen) => sen < interval), [picked, interval]);
  const most = Math.min(10, small.length);
  const count = Math.min(wrong, most);
  const { projected, upper } = useMemo(
    () => project(small.slice(0, count).map((book) => ({ book, audited: Math.round((book * (100 - by)) / 100) })), { interval, confidence }),
    [small, count, by, interval, confidence],
  );
  // The interval is rounded down to whole sen, so a clean sample lands within a hair of tolerable.
  const verdict = projected > tolerable ? "over" : upper > tolerable * 1.0001 ? "close" : "clear";
  const words = {
    clear: { title: "The sample backs the balance", means: "Even the likely worst case stays within what you’d tolerate." },
    close: { title: "Not enough yet", means: "Your best estimate is tolerable, but the likely worst case isn’t. Test more, or ask the client to look." },
    over: { title: "The balance looks wrong", means: "Your best estimate alone is more than you’d tolerate. The sample can’t support this balance." },
  }[verdict];
  const reach = Math.max(upper, tolerable) * 1.08;
  const width = (sen: number) => `${(sen / reach) * 100}%`;
  if (most === 0) return null;

  return (
    <div class={css.findings} data-verdict={verdict}>
      <div class={css.ask}>
        <h3>Found some errors?</h3>
        <p>A sample speaks for everything you didn’t open. Suppose a few picked items were overstated.</p>
        <Slider label="Items overstated" shown={String(count)} min={0} max={most} step={1} value={count} set={setWrong} />
        <Slider label="Each by" shown={`${by}%`} min={5} max={100} step={5} value={by} set={setBy} />
      </div>
      <div class={css.answer}>
        <p aria-live="polite"><strong>{words.title}</strong>{words.means}</p>
        <div class={css.bar} aria-hidden="true">
          <i class={css.upper} style={{ width: width(upper) }} />
          <i class={css.projected} style={{ width: width(projected) }} />
          <i class={css.limit} style={{ left: width(tolerable) }} />
        </div>
        <dl>
          <div><dt><i class={css.projected} />Best estimate</dt><dd>{short(projected)}</dd></div>
          <div><dt><i class={css.upper} />Likely worst case, {confidence * 100}% sure</dt><dd>{short(upper)}</dd></div>
          <div><dt><i class={css.limit} />Tolerable</dt><dd>{short(tolerable)}</dd></div>
        </dl>
      </div>
    </div>
  );
}
