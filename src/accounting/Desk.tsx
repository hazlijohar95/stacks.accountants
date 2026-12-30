import type { ComponentChildren } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { codeLine, type Entry } from "../tools/coding";
import { spread } from "../tools/prepaid";
import clay from "./clay.webp";
import gold from "./gold.webp";
import sage from "./sage.webp";
import { money } from "./money";
import css from "./Desk.module.css";

const examples = ["Grab to client RM 23.40", "Office rent RM 2,800", "Received from customer RM 4,250", "Kopi with auditors RM 18.90"];
const portions = spread(1_950_000, 12, "2026-12");
const steps = ["Bank reconciled", "Prepaids spread", "Payroll posted", "Suspense cleared"];

/** Type a cost, watch it become an entry. Four more scenes wait on either side. */
export default function Desk() {
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [text, setText] = useState("");
  const [example, setExample] = useState(0);
  const [entry, setEntry] = useState<Entry | null>(() => codeLine(examples[0] ?? ""));
  const [problem, setProblem] = useState("");
  const before = useRef(0);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => show(at + 1), 4200);
    return () => clearTimeout(timer);
  }, [playing, at]);

  const show = (next: number) => {
    before.current = at;
    const scene = (next + scenes.length) % scenes.length;
    if (scene === 0 && playing) {
      const following = (example + 1) % examples.length;
      setExample(following);
      setEntry(codeLine(examples[following] ?? ""));
    }
    setAt(scene);
  };
  const submit = (event: Event) => {
    event.preventDefault();
    const line = text.trim() || (examples[example] ?? "");
    const coded = codeLine(line);
    setPlaying(false);
    setProblem(coded ? "" : "Add an amount, like RM 23.40.");
    if (!coded) return;
    setText(line);
    setEntry(coded);
    before.current = at;
    setAt(0);
  };

  const scenes: { title: string; image?: string; body: ComponentChildren }[] = [
    { title: "Every line finds its account.", body: entry && <Journal key={`${entry.text}${entry.sen}`} entry={entry} /> },
    { title: "Bank meets ledger.", image: sage.src, body: <Match /> },
    { title: "Costs land in their month.", image: gold.src, body: <Year /> },
    { title: "The checklist checks itself.", image: clay.src, body: <Checklist /> },
    {
      title: "Nothing left over.",
      body: (
        <div class={`${css.card} ${css.zero}`}>
          <span>Difference</span>
          <strong class="mono">0.00</strong>
        </div>
      ),
    },
  ];

  return (
    <div class={css.desk} id="code">
      <form onSubmit={submit}>
        <label>
          <span class="hidden">A cost or a receipt, with its amount</span>
          <input
            value={text}
            placeholder={examples[example]}
            autocomplete="off"
            enterkeyhint="go"
            onFocus={() => setPlaying(false)}
            onInput={(event) => setText(event.currentTarget.value)}
          />
        </label>
        <button type="submit">Code this line</button>
      </form>
      <p class={css.note} role="status">
        {problem || (!playing && entry && at === 0 ? explain(entry) : "Type any cost. Plain word rules pick the account.")}
      </p>

      <div class={css.stage}>
        {scenes.map(({ title, image, body }, i) => {
          const place = offset(i - at, scenes.length);
          const jumped = Math.abs(place - offset(i - before.current, scenes.length)) > 2;
          return (
            <div
              key={title}
              class={`${css.tile} ${jumped ? css.jumped : ""}`}
              data-scene={i}
              style={{ "--place": place, "--size": [1, 0.811, 0.6][Math.abs(place)], "--shift": [0, 61, 102.5][Math.abs(place)], zIndex: 3 - Math.abs(place), backgroundImage: image && `url(${image})` }}
            >
              {place === 0 ? (
                <div class={css.scene} key={at}>
                  <p class="mono">{title}</p>
                  {body}
                </div>
              ) : (
                <button
                  type="button"
                  aria-label={`Show: ${title}`}
                  onClick={() => {
                    setPlaying(false);
                    show(i);
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
      <button type="button" class={css.pause} onClick={() => setPlaying(!playing)}>
        {playing ? "Pause" : "Play"}
      </button>
    </div>
  );
}

const offset = (distance: number, count: number) => ((((distance + 2) % count) + count) % count) - 2;
const explain = ({ because, debit, credit }: Entry) =>
  because ? `“${because}” puts it in ${credit === "Bank" ? debit : credit}.` : "No rule fits, so it waits in Suspense for you.";

function Journal({ entry }: { entry: Entry }) {
  return (
    <div class={`${css.card} ${css.journal}`}>
      <p>
        <strong>{entry.text}</strong>
        <span class={entry.because ? css.good : css.ask}>{entry.because ? "Coded" : "Your call"}</span>
      </p>
      <table>
        <thead>
          <tr><th>Account</th><th>Debit</th><th>Credit</th></tr>
        </thead>
        <tbody>
          <tr><td>{entry.debit}</td><td class="mono">{money(entry.sen)}</td><td /></tr>
          <tr><td>{entry.credit}</td><td /><td class="mono">{money(entry.sen)}</td></tr>
        </tbody>
      </table>
    </div>
  );
}

function Match() {
  return (
    <div class={css.match}>
      {["Bank statement", "Ledger"].map((side) => (
        <div class={css.card} key={side}>
          <span>{side}</span>
          <p>Invoice 1043 <b class="mono">6,900.00</b></p>
        </div>
      ))}
      <span class={css.pill}><Dots /> Matched, one day apart</span>
    </div>
  );
}

function Year() {
  return (
    <div class={`${css.card} ${css.year}`}>
      <p>Annual software <b class="mono">19,500.00</b></p>
      <div>{portions.map(({ month }, i) => <i key={month} style={{ animationDelay: `${i * 45}ms` }} />)}</div>
      <p><span>Dec</span><span class="mono">1,625.00 a month</span><span>Nov</span></p>
    </div>
  );
}

function Checklist() {
  return (
    <ul class={`${css.card} ${css.checklist}`}>
      {steps.map((step, i) => (
        <li key={step} style={{ "--wait": `${i * 420 + 300}ms` }}><i />{step}</li>
      ))}
    </ul>
  );
}

export function Dots() {
  return (
    <svg class={css.dots} viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      {[[8, 2], [13, 5], [13, 11], [8, 14], [3, 11], [3, 5], [8, 8]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.35" style={{ animationDelay: `${i * 110}ms` }} />
      ))}
    </svg>
  );
}
