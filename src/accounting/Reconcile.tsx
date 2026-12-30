import { useEffect, useMemo, useState } from "preact/hooks";
import { parseLines, reconcile, type Item, type Line, type Reason } from "../tools/reconcile";
import { ledgerLines, statementLines } from "./books";
import css from "./Reconcile.module.css";

const money = (sen: number) =>
  `${sen < 0 ? "−" : ""}${(Math.abs(sen) / 100).toLocaleString("en-MY", { minimumFractionDigits: 2 })}`;
const day = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

const reasons: Record<Reason, { why: string; action: string; done: string }> = {
  swapped: { why: "Two digits swapped in the ledger", action: "Fix the ledger", done: "Fixed" },
  post: { why: "On the statement, not in the ledger", action: "Post the entry", done: "Posted" },
  timing: { why: "In the ledger, not at the bank yet", action: "Carry forward", done: "Carried" },
};

interface Books {
  bank: Line[];
  ledger: Line[];
}
const sample: Books = { bank: statementLines, ledger: ledgerLines };

export default function Reconcile() {
  const [books, setBooks] = useState(sample);
  const [editing, setEditing] = useState(false);
  /** How many pairs have been ticked so far; null until matching starts. */
  const [ticked, setTicked] = useState<number | null>(null);
  const [explained, setExplained] = useState<ReadonlySet<number>>(new Set());
  const { pairs, items, difference } = useMemo(() => reconcile(books.bank, books.ledger), [books]);

  const matched = ticked !== null && ticked >= pairs.length;
  const left = difference - items.reduce((sum, item, i) => (explained.has(i) ? sum + item.sen : sum), 0);
  const done = matched && explained.size === items.length;

  useEffect(() => {
    if (ticked === null || ticked >= pairs.length) return;
    const quick = matchMedia("(prefers-reduced-motion: reduce)").matches || pairs.length > 40;
    const timer = setTimeout(() => setTicked(quick ? pairs.length : ticked + 1), quick ? 0 : 130);
    return () => clearTimeout(timer);
  }, [ticked, pairs]);

  const restart = (next: Books = books) => {
    setBooks(next);
    setTicked(null);
    setExplained(new Set());
    setEditing(false);
  };

  const state = (side: "bank" | "ledger", index: number) => {
    const at = pairs.findIndex((pair) => pair[side === "bank" ? 0 : 1] === index);
    if (at >= 0) return ticked !== null && at < ticked ? css.matched : "";
    if (!matched) return "";
    const item = items.findIndex((candidate) => candidate[side] === index);
    return explained.has(item) ? css.matched : css.open;
  };

  const column = (side: "bank" | "ledger", title: string) => (
    <div class={css.column}>
      <h3>
        {title}
        <span class="mono">{money(books[side].reduce((sum, { sen }) => sum + sen, 0))}</span>
      </h3>
      <ul>
        {books[side].map((line, i) => (
          <li key={i} class={state(side, i)}>
            <span class={css.tick} aria-hidden="true" />
            <span class={css.date}>{day(line.date)}</span>
            <span class={css.text}>{line.text}</span>
            <span class="mono">{money(line.sen)}</span>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <div class={css.window}>
      <div class={css.head}>
        <div>
          <strong>Bank reconciliation</strong>
          <span class={css.tag}>{books === sample ? "Sample books" : "Your books"}</span>
        </div>
        <button type="button" class={css.quiet} onClick={() => (editing ? setEditing(false) : setEditing(true))}>
          {editing ? "Back" : "Use your own"}
        </button>
      </div>

      {editing ? (
        <Editor books={books} onUse={restart} onSample={() => restart(sample)} />
      ) : (
        <>
          <div class={`${css.status} ${done ? css.done : ""}`}>
            <p aria-live="polite">
              <span>{done ? "Reconciled. Every ringgit is explained." : "Difference to explain"}</span>
              <strong class="mono">RM {money(left)}</strong>
            </p>
            {ticked === null ? (
              <button type="button" class={css.main} onClick={() => setTicked(0)}>
                Match the lines
              </button>
            ) : done ? (
              <button type="button" class={css.again} onClick={() => restart()}>
                Start again
              </button>
            ) : (
              <span class={css.progress}>
                {Math.min(ticked, pairs.length)} matched{matched && `, ${items.length - explained.size} to explain`}
              </span>
            )}
          </div>
          <div class={css.columns}>
            {column("bank", "Bank statement")}
            {column("ledger", "Ledger")}
          </div>
          {matched && items.length > 0 && (
            <ul class={css.items}>
              {items.map((item, i) => (
                <Explain
                  key={i}
                  item={item}
                  books={books}
                  done={explained.has(i)}
                  onDone={() => setExplained(new Set([...explained, i]))}
                />
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

function Explain({ item, books, done, onDone }: { item: Item; books: Books; done: boolean; onDone: () => void }) {
  const line = books.bank[item.bank ?? -1] ?? books.ledger[item.ledger ?? -1];
  const { why, action, done: finished } = reasons[item.reason];
  return (
    <li class={done ? css.explained : ""}>
      <span>
        <strong>{line?.text}</strong>
        <span>{why}</span>
      </span>
      <span class="mono">{money(item.sen)}</span>
      <button type="button" disabled={done} onClick={onDone}>
        {done ? finished : action}
      </button>
    </li>
  );
}

const asText = (lines: Line[]) => lines.map(({ date, text, sen }) => `${date}, ${text}, ${(sen / 100).toFixed(2)}`).join("\n");

function Editor({ books, onUse, onSample }: { books: Books; onUse: (books: Books) => void; onSample: () => void }) {
  const [bank, setBank] = useState(asText(books.bank));
  const [ledger, setLedger] = useState(asText(books.ledger));
  const [problem, setProblem] = useState("");
  const use = (event: Event) => {
    event.preventDefault();
    try {
      onUse({ bank: parseLines(bank), ledger: parseLines(ledger) });
    } catch (error) {
      setProblem(error instanceof Error ? error.message : String(error));
    }
  };
  return (
    <form class={css.editor} onSubmit={use}>
      <p>
        One line each: date, description, amount. Money out is negative. Both sides should start from the same opening
        balance. Nothing you paste leaves this page.
      </p>
      <div>
        <label>
          Bank statement
          <textarea class="mono" rows={9} spellcheck={false} value={bank} onInput={(e) => setBank(e.currentTarget.value)} />
        </label>
        <label>
          Ledger
          <textarea class="mono" rows={9} spellcheck={false} value={ledger} onInput={(e) => setLedger(e.currentTarget.value)} />
        </label>
      </div>
      <p role="alert" class={css.problem}>{problem}</p>
      <div class={css.actions}>
        <button type="submit" class={css.main}>Use these</button>
        <button type="button" class={css.quiet} onClick={onSample}>Back to the sample</button>
      </div>
    </form>
  );
}
