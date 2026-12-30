import { useMemo, useState } from "preact/hooks";
import { flagJournals, parseJournals, type Trait } from "../tools/journals";
import { money } from "./AmountList";
import { entries } from "./books";
import css from "./Journals.module.css";
import panel from "./Panel.module.css";
import { client } from "./plan";

const traits: { id: Trait; name: string; why: string; short: string }[] = [
  { id: "late", name: "After the year closed", why: "Posted once the period was over.", short: "Late" },
  { id: "bare", name: "Little explanation", why: "The description is blank or nearly so.", short: "Bare" },
  { id: "account", name: "Rarely used account", why: "Two entries or fewer all year.", short: "Rare account" },
  { id: "person", name: "Rarely posts", why: "Someone with two entries or fewer.", short: "Rare poster" },
  { id: "round", name: "Round amount", why: "Whole thousands of ringgit.", short: "Round" },
];
const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/** How many entries the wall draws. All of them are read. */
const DRAWN = 1000;

export default function Journals() {
  const [on, setOn] = useState<Trait[]>(["late", "bare", "account", "person"]);
  const [own, setOwn] = useState(false);
  const [text, setText] = useState("");
  const [end, setEnd] = useState(client.yearEnd);

  const read = useMemo(() => {
    if (!own) return { journals: entries, problem: "" };
    try {
      return { journals: parseJournals(text), problem: "" };
    } catch (error) {
      return { journals: [], problem: error instanceof Error ? error.message : "Those rows couldn’t be read." };
    }
  }, [own, text]);
  const { journals, problem } = read;
  const close = own ? end : client.yearEnd;
  const flagged = useMemo(() => flagJournals(journals, close, on), [journals, close, on]);
  const counts = useMemo(() => {
    const found = flagJournals(journals, close, traits.map(({ id }) => id));
    return new Map(traits.map(({ id }) => [id, found.filter((entry) => entry.traits.includes(id)).length]));
  }, [journals, close]);
  const heat = new Map(flagged.map(({ index, traits }) => [index, traits.length]));
  const shown = journals.slice(0, DRAWN);

  return (
    <div class={panel.split}>
      <div class={panel.ground}>
        <div class={`${panel.sheet} ${css.sheet}`}>
          <div class={css.head}>
            <p aria-live="polite"><b>{flagged.length}</b> of {journals.length.toLocaleString("en-MY")} entries worth reading{journals.length > DRAWN && `. The first ${DRAWN.toLocaleString("en-MY")} are drawn`}</p>
            <button type="button" class={css.swap} onClick={() => setOwn(!own)}>{own ? "Use the invented ledger" : "Use your own entries"}</button>
          </div>
          {own && (
            <div class={css.paste}>
              <label>
                Date, posted by, account, description, amount
                <textarea
                  class="mono"
                  rows={4}
                  spellcheck={false}
                  placeholder={"2026-12-31, Aina, Sales, Year-end sales, 80000.00\n2027-01-04, Farid, Accruals, , 5000.00"}
                  value={text}
                  onInput={(event) => setText(event.currentTarget.value)}
                />
              </label>
              <label>
                Year end
                <input type="date" value={end} onInput={(event) => setEnd(event.currentTarget.value)} />
              </label>
              {problem && <p role="alert">{problem}</p>}
            </div>
          )}
          {journals.length > 0 && (
            <div class={css.wall} aria-hidden="true">
              {shown.map((_, i) => <i key={i} data-heat={Math.min(4, heat.get(i) ?? 0)} />)}
            </div>
          )}
          {flagged.length > 0 && (
            <ul class={css.found}>
              {flagged.slice(0, 5).map(({ index, traits: why }) => {
                const entry = journals[index];
                return entry && (
                  <li key={index}>
                    <span class="mono">{Number.isNaN(Date.parse(entry.date)) ? entry.date : date.format(Date.parse(entry.date))}</span>
                    <span><b>{entry.account}</b> <span>{entry.text ? `“${entry.text}”` : "No description"}, by {entry.by}</span></span>
                    <span class="mono">{money(entry.sen)}</span>
                    <span class={css.why}>{traits.filter(({ id }) => why.includes(id)).map(({ id, short }) => <em key={id}>{short}</em>)}</span>
                  </li>
                );
              })}
            </ul>
          )}
          {journals.length > 0 && flagged.length === 0 && <p class={css.none}>Nothing carries the traits you picked. Turn on another.</p>}
        </div>
      </div>
      <div class={panel.options} role="group" aria-label="Traits to look for">
        {traits.map(({ id, name, why }) => (
          <button
            key={id}
            type="button"
            class={panel.option}
            aria-pressed={on.includes(id)}
            onClick={() => setOn(on.includes(id) ? on.filter((trait) => trait !== id) : [...on, id])}
          >
            <b>{name} <small class="mono">{counts.get(id)}</small></b>
            <span>{why}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
