import type { ComponentChildren } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import tax from "../data/tax.json";
import { assess } from "../tools/relief";
import { ringgit } from "./ringgit";
import css from "./Wallet.module.css";

const { reliefs } = tax;
const HIGHEST = 300_000;

/** Counts from the last number to the next one. */
function useCount(target: number) {
  const [shown, setShown] = useState(target);
  const last = useRef(target);
  useEffect(() => {
    const from = last.current;
    if (from === target) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      last.current = target;
      setShown(target);
      return;
    }
    const started = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const t = Math.min(1, Math.max(0, now - started) / 450);
      last.current = from + (target - from) * (1 - (1 - t) ** 4);
      setShown(last.current);
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return shown;
}

export default function Wallet({ children }: { children: ComponentChildren }) {
  const [income, setIncome] = useState(96_000);
  const [claims, setClaims] = useState<Record<string, number>>({ "epf-contributions": 4000, "lifestyle-relief": 1800 });

  const { tax: due, chargeable } = assess(income, Object.values(claims), tax);
  const saved = assess(income, [], tax).tax - due;
  const shownDue = useCount(due);

  const toggle = (slug: string, cap: number) =>
    setClaims((now) => {
      if (!(slug in now)) return { ...now, [slug]: cap };
      const { [slug]: _, ...rest } = now;
      return rest;
    });
  const claimed = Object.keys(claims).flatMap((slug) => reliefs.find((relief) => relief.slug === slug) ?? []);

  return (
    <div class={css.wallet}>
      <div class={css.pitch}>
        {children}
        <label class={css.income}>
          <span>
            Your income for the year <output class="mono">{ringgit(income)}</output>
          </span>
          <input
            type="range"
            min={12_000}
            max={HIGHEST}
            step={1000}
            value={income}
            style={`--at:${(income - 12_000) / (HIGHEST - 12_000)}`}
            onInput={(event) => setIncome(event.currentTarget.valueAsNumber)}
          />
        </label>
      </div>

      <div class={css.phone}>
        <p class={css.label}>Tax to pay, {tax.ya}</p>
        <p class={css.due}>{ringgit(shownDue)}</p>
        <p class={css.saved} aria-live="polite">
          {saved > 0 ? `${ringgit(saved)} less with your reliefs` : "Pick a relief below"}
        </p>
        <ul>
          {claimed.map(({ slug, name, cap }) => (
            <li key={slug}>
              <label>
                <span>
                  {name}
                  <output>−{ringgit(claims[slug] ?? 0)}</output>
                </span>
                <input
                  type="range"
                  min={0}
                  max={cap}
                  step={50}
                  value={claims[slug]}
                  style={`--at:${(claims[slug] ?? 0) / cap}`}
                  onInput={(event) => setClaims({ ...claims, [slug]: event.currentTarget.valueAsNumber })}
                />
              </label>
            </li>
          ))}
          <li class={css.self}>
            <span>
              Relief everyone gets
              <span>−{ringgit(tax.self.cap)}</span>
            </span>
          </li>
        </ul>
        <p class={css.chargeable}>
          Taxed on <span>{ringgit(chargeable)}</span>
        </p>
      </div>

      <ul class={css.cards} aria-label="Reliefs you can claim">
        {reliefs.map(({ slug, name, cap, law }, i) => (
          <li key={slug}>
            <button type="button" data-tone={i % 6} aria-pressed={slug in claims} onClick={() => toggle(slug, cap)}>
              <strong>{name}</strong>
              <span class={css.section}>{/s\.\d+(\(\w+\))*/.exec(law)?.[0]}</span>
              <span class={css.cap}>
                <span>up to</span> {ringgit(cap)}
              </span>
              <span class={css.mark} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
