import { useEffect, useRef, useState } from "preact/hooks";
import tax from "../data/tax.json";
import { assess } from "../tools/relief";
import { ringgit } from "./ringgit";
import css from "./Phone.module.css";

const { reliefs, bands } = tax;
const LEAST = 12_000;
const MOST = 300_000;
const views = ["Income", "Reliefs", "Bands"] as const;
const icons = {
  Income: "M5 12h14M12 5v14",
  Reliefs: "M6 7h12M6 12h12M6 17h7",
  Bands: "M6 18v-5M12 18V9M18 18V5",
  Reset: "M18 8a7 7 0 1 0 1 6M18.500 4v4h-4",
};
const tones = ["#4a55e8", "#e8714a", "#8b5cf0", "#3d9be0", "#2fa576", "#d8488f"];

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

const starting = { "epf-contributions": 4000, "lifestyle-relief": 1800 };

export default function Phone() {
  const [view, setView] = useState<(typeof views)[number]>("Reliefs");
  const [income, setIncome] = useState(96_000);
  const [claims, setClaims] = useState<Record<string, number>>(starting);

  const { tax: due, chargeable } = assess(income, Object.values(claims), tax);
  const saved = assess(income, [], tax).tax - due;
  const shown = useCount(due);

  const toggle = (slug: string, cap: number) =>
    setClaims((now) => {
      if (!(slug in now)) return { ...now, [slug]: cap };
      const { [slug]: _, ...rest } = now;
      return rest;
    });

  return (
    <div class={css.phone}>
      <i class={css.island} aria-hidden="true" />
      <div class={css.top}>
        <p>Tax to pay · {tax.ya}</p>
        <p class={css.due}>{ringgit(shown)}</p>
        <p class={css.saved} aria-live="polite">
          {saved > 0 ? `${ringgit(saved)} saved by reliefs` : "No reliefs yet"}
        </p>
        <div class={css.actions} role="group" aria-label="Show">
          {views.map((name) => (
            <button key={name} type="button" aria-pressed={view === name} onClick={() => setView(name)}>
              <Icon path={icons[name]} />
              {name}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setIncome(96_000);
              setClaims(starting);
            }}
          >
            <Icon path={icons.Reset} />
            Reset
          </button>
        </div>
      </div>

      <div class={css.sheet} key={view}>
        {view === "Income" && (
          <div class={css.income}>
            <label>
              Income for the year
              <output>{ringgit(income)}</output>
              <input
                type="range"
                min={LEAST}
                max={MOST}
                step={1000}
                value={income}
                style={`--at:${(income - LEAST) / (MOST - LEAST)}`}
                onInput={(event) => setIncome(event.currentTarget.valueAsNumber)}
              />
            </label>
            <div>
              {[48_000, 72_000, 120_000, 240_000].map((amount) => (
                <button key={amount} type="button" aria-pressed={income === amount} onClick={() => setIncome(amount)}>
                  {ringgit(amount)}
                </button>
              ))}
            </div>
            <dl>
              <div><dt>Income</dt><dd>{ringgit(income)}</dd></div>
              <div><dt>Relief everyone gets</dt><dd>−{ringgit(tax.self.cap)}</dd></div>
              <div><dt>Reliefs you picked</dt><dd>−{ringgit(Object.values(claims).reduce((sum, claim) => sum + claim, 0))}</dd></div>
              <div><dt>Taxed on</dt><dd>{ringgit(chargeable)}</dd></div>
            </dl>
          </div>
        )}
        {view === "Reliefs" && (
          <ul class={css.reliefs}>
            {reliefs.map(({ slug, name, cap, law }, i) => {
              const claim = claims[slug];
              return (
                <li key={slug}>
                  <button type="button" aria-pressed={claim !== undefined} onClick={() => toggle(slug, cap)}>
                    <i style={{ background: tones[i % tones.length] }}>{name[0]}</i>
                    <span>
                      <b>{name}</b>
                      {/s\.\d+(\(\w+\))*/.exec(law)?.[0]}
                    </span>
                    <span>
                      <b>{claim === undefined ? ringgit(cap) : `−${ringgit(claim)}`}</b>
                      {claim === undefined ? "up to" : `of ${ringgit(cap)}`}
                    </span>
                  </button>
                  {claim !== undefined && (
                    <input
                      type="range"
                      aria-label={`${name}: how much you claim`}
                      min={0}
                      max={cap}
                      step={50}
                      value={claim}
                      style={`--at:${claim / cap}`}
                      onInput={(event) => setClaims({ ...claims, [slug]: event.currentTarget.valueAsNumber })}
                    />
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {view === "Bands" && (
          <ul class={css.bands}>
            {bands.map(({ from_rm, to_rm, rate_percent }) => {
              const inBand = Math.max(0, Math.min(chargeable, to_rm ?? Infinity) - from_rm);
              const full = to_rm ? inBand / (to_rm - from_rm) : inBand > 0 ? 1 : 0;
              return (
                <li key={from_rm} class={inBand > 0 ? css.used : ""}>
                  <span>{rate_percent}%</span>
                  <span>
                    {to_rm ? `to ${ringgit(to_rm)}` : `above ${ringgit(from_rm)}`}
                    <i><i style={{ width: `${full * 100}%` }} /></i>
                  </span>
                  <span>{ringgit((inBand * rate_percent) / 100)}</span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
