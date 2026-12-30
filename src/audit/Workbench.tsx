import { useMemo, useState } from "preact/hooks";
import { parseAmounts } from "../tools/first-digits";
import Digits from "./Digits";
import SamplePicker from "./SamplePicker";
import { spending, statement, type Amount } from "./spending";
import css from "./Workbench.module.css";

/** Both tests share one set of figures: the federal spending lines, or whatever is pasted in. */
export default function Workbench() {
  const [own, setOwn] = useState(false);
  const [text, setText] = useState("");
  const pasted = useMemo(
    (): Amount[] => parseAmounts(text).map((amount, i) => ({ sen: Math.round(amount * 100), name: `Amount ${i + 1}` })),
    [text],
  );
  const amounts = own ? pasted : spending;

  return (
    <div class={css.bench}>
      <div class={css.source}>
        <div class={css.switch} role="group" aria-label="Figures to test">
          <button type="button" aria-pressed={!own} onClick={() => setOwn(false)}>Federal spending</button>
          <button type="button" aria-pressed={own} onClick={() => setOwn(true)}>Your own figures</button>
        </div>
        {own ? (
          <label class={css.paste}>
            Paste a column of amounts
            <textarea
              class="mono"
              rows={5}
              spellcheck={false}
              placeholder={"1,250.00\n318.40\n(45.10)"}
              value={text}
              onInput={(event) => setText(event.currentTarget.value)}
            />
            <span aria-live="polite">
              {pasted.length.toLocaleString("en-MY")} amounts read. They stay in this page.
            </span>
          </label>
        ) : (
          <p>
            {spending.length.toLocaleString("en-MY")} lines of operating spending from <a href={statement.url}>{statement.title}</a>. They were read by
            machine, and only activities whose lines add up to their printed total are used.
          </p>
        )}
      </div>
      {/* The key starts both tests afresh when the figures change hands. */}
      <Digits key={`digits-${own}`} amounts={amounts} />
      <SamplePicker key={`sample-${own}`} amounts={amounts} />
    </div>
  );
}
