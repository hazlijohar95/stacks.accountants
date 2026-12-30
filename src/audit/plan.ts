/** The plan you set in the first tool, so the last one can measure against it. */
import { useEffect, useState } from "preact/hooks";
import { materiality, type Lines } from "../tools/materiality";

/** An invented company. "Contoh" is Malay for "example". */
export const client = { name: "Contoh Manufacturing Sdn Bhd", yearEnd: "2026-12-31", profit: 315_000_000, revenue: 4_820_000_000, assets: 3_640_000_000 };

let lines = materiality({ benchmark: client.profit, percent: 5, performance: 75, trivial: 5 });
const listeners = new Set<(next: Lines) => void>();

export function setLines(next: Lines) {
  lines = next;
  for (const listener of listeners) listener(next);
}
export function useLines(): Lines {
  const [value, setValue] = useState(lines);
  useEffect(() => {
    setValue(lines);
    listeners.add(setValue);
    return () => void listeners.delete(setValue);
  }, []);
  return value;
}
