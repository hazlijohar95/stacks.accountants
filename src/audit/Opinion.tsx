import { useState } from "preact/hooks";
import { leftOver } from "../tools/materiality";
import { opinionFor, type Matter, type Opinion as Kind } from "../tools/opinion";
import { money } from "./AmountList";
import css from "./Opinion.module.css";
import panel from "./Panel.module.css";
import { client, useLines } from "./plan";

/** Misstatements found at the invented client: what each does to profit, in sen. */
const found = [
  { name: "Stock counted twice", sen: 9_640_000 },
  { name: "January sales booked in December", sen: 7_215_000 },
  { name: "Unpaid freight left out", sen: 1_880_000 },
];
const choices: { matter: Matter; pervasive: boolean; name: string; why: string }[] = [
  { matter: "none", pervasive: false, name: "Nothing material is left", why: "You have the evidence, and it holds." },
  { matter: "misstated", pervasive: false, name: "Wrong in one place", why: "Material, but confined to part of the accounts." },
  { matter: "misstated", pervasive: true, name: "Wrong throughout", why: "Material and pervasive." },
  { matter: "noEvidence", pervasive: false, name: "Couldn’t check one place", why: "What you couldn’t see might be material there." },
  { matter: "noEvidence", pervasive: true, name: "Couldn’t check enough", why: "It might be material, and it might be everywhere." },
];
const year = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(Date.parse(client.yearEnd));
const rest = `the financial position of the Company as at ${year}, and of its financial performance and its cash flows for the year then ended, in accordance with International Financial Reporting Standards`;
const titles: Record<Kind, string> = {
  unmodified: "Opinion",
  qualified: "Qualified Opinion",
  adverse: "Adverse Opinion",
  disclaimer: "Disclaimer of Opinion",
};
const stamps: Record<Kind, string> = { unmodified: "Unmodified", qualified: "Qualified", adverse: "Adverse", disclaimer: "Disclaimer" };

function Words({ kind, matter }: { kind: Kind; matter: Matter }) {
  switch (kind) {
    case "unmodified":
      return <p>In our opinion, the accompanying financial statements <mark>give a true and fair view</mark> of {rest}.</p>;
    case "qualified":
      return (
        <p>
          In our opinion, <mark>except for the {matter === "noEvidence" && "possible "}effects of the matter</mark> described in the Basis for Qualified
          Opinion section of our report, the accompanying financial statements give a true and fair view of {rest}.
        </p>
      );
    case "adverse":
      return (
        <p>
          In our opinion, because of the significance of the matter described in the Basis for Adverse Opinion section of our report, the accompanying
          financial statements <mark>do not give a true and fair view</mark> of {rest}.
        </p>
      );
    case "disclaimer":
      return (
        <p>
          <mark>We do not express an opinion</mark> on the accompanying financial statements. Because of the significance of the matter described in
          the Basis for Disclaimer of Opinion section of our report, we have not been able to obtain sufficient appropriate audit evidence to provide a
          basis for an audit opinion.
        </p>
      );
  }
}

export default function Opinion() {
  const lines = useLines();
  const [corrected, setCorrected] = useState([true, true, false]);
  const [picked, setPicked] = useState(0);
  const { net, material } = leftOver(found.filter((_, i) => !corrected[i]).map(({ sen }) => sen), lines);
  // With a material error still in the accounts, "nothing material is left" isn't on offer.
  const chosen = material && picked === 0 ? 1 : picked;
  const { matter, pervasive } = choices[chosen] ?? { matter: "none", pervasive: false };
  const kind = opinionFor(matter, pervasive);
  const meter = Math.min(1, net / (lines.overall * 1.25));

  return (
    <div>
      <div class={css.ledger}>
        <ul>
          {found.map(({ name, sen }, i) => (
            <li key={name}>
              <button
                type="button"
                aria-pressed={!corrected[i]}
                onClick={() => setCorrected(corrected.map((value, at) => (at === i ? !value : value)))}
              >
                <span>{name}</span>
                <b class="mono">RM {money(sen)}</b>
                <em>{corrected[i] ? "Client corrected it" : "Left uncorrected"}</em>
              </button>
            </li>
          ))}
        </ul>
        <div class={css.sum}>
          <span class={css.meter} data-material={material} aria-hidden="true"><i style={{ width: `${meter * 100}%` }} /></span>
          <p aria-live="polite">
            <b>RM {money(net)}</b> left uncorrected, {material ? "above" : "within"} the materiality of <b>RM {money(lines.overall)}</b> set in <a href="#plan">your plan</a>.
          </p>
        </div>
      </div>
      <div class={panel.split}>
        <div class={panel.ground}>
          <article class={`${panel.sheet} ${css.paper}`} data-kind={kind}>
            <span class={css.stamp} key={kind}>{stamps[kind]}</span>
            <h3>Independent Auditor’s Report</h3>
            <p class={css.to}>To the members of {client.name}</p>
            <div key={`${kind}-${matter}`} class={css.words} aria-live="polite">
              <h4>{titles[kind]}</h4>
              <Words kind={kind} matter={matter} />
              <h4>{kind === "unmodified" ? "Basis for Opinion" : `Basis for ${titles[kind]}`}</h4>
            </div>
            <div class={css.lines} aria-hidden="true"><i /><i /><i /><i /></div>
            <svg viewBox="0 0 180 50" width="150" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" key={`sign-${kind}`}>
              <path pathLength="1" d="M6 36c12-24 22-34 26-28 5 8-14 34-9 35 7 1 14-22 20-21 5 1-4 17 2 18 7 1 11-17 17-16 5 1-2 14 4 15 9 1 14-22 22-20 5 2-4 17 3 18 12 2 30-14 78-20" />
            </svg>
          </article>
        </div>
        <div class={panel.options} role="group" aria-label="What you concluded">
          {choices.map(({ name, why }, i) => (
            <button key={name} type="button" class={panel.option} aria-pressed={i === chosen} disabled={i === 0 && material} onClick={() => setPicked(i)}>
              <b>{name}</b>
              <span>{i === 0 && material ? "Not while a material error is still in there." : why}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
