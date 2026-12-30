import { useState } from "preact/hooks";
import tax from "../data/tax.json";
import { ringgit } from "./ringgit";

/** Four of the reliefs, one for each card on the shelf. */
const shown = ["epf-contributions", "parent-medical", "sspn-net-savings", "childcare-fees"].flatMap(
  (slug) => tax.reliefs.find((relief) => relief.slug === slug) ?? [],
);

export default function Shelf() {
  const [at, setAt] = useState(0);
  const relief = shown[at];
  return (
    <div class="shelf-picker">
      {relief && (
        <p key={relief.slug} aria-live="polite">
          <strong>{ringgit(relief.cap)}</strong>
          <span>{/s\.\d+(\(\w+\))*/.exec(relief.law)?.[0]}, Income Tax Act 1967</span>
        </p>
      )}
      <div role="group" aria-label="Relief">
        {shown.map(({ slug, name }, i) => (
          <button key={slug} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
