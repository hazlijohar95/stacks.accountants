import { codeLine } from "./coding.ts";
import { spread } from "./prepaid.ts";
import assert from "node:assert/strict";
import { test } from "node:test";
import spending from "../data/spending.json" with { type: "json" };
import tax from "../data/tax.json" with { type: "json" };
import { expectedShare, firstDigit, firstDigits, parseAmounts, verdictFor } from "./first-digits.ts";
import { isSwapped, parseLines, reconcile } from "./reconcile.ts";
import { assess, taxOn } from "./relief.ts";
import { confidenceFactor, sampleByValue, seeded } from "./sample.ts";

const amounts = spending.map((line) => Number(line[4]));

test("first digits: reads the leading digit", () => {
  assert.equal(firstDigit(0.0042), 4);
  assert.equal(firstDigit(-1999), 1);
  assert.equal(firstDigit(0), null);
});
test("first digits: expected shares add up to one", () => {
  assert.ok(Math.abs([1, 2, 3, 4, 5, 6, 7, 8, 9].reduce((sum, d) => sum + expectedShare(d), 0) - 1) < 1e-12);
});
test("first digits: powers of two fit, a flat spread doesn't, and the limits are exclusive", () => {
  assert.equal(firstDigits(Array.from({ length: 1000 }, (_, i) => 2 ** i)).verdict, "fits");
  assert.equal(firstDigits(Array.from({ length: 900 }, (_, i) => i + 100)).verdict, "off");
  assert.deepEqual([0.012, 0.0121, 0.015, 0.0151].map(verdictFor), ["fits", "marginal", "marginal", "off"]);
});
test("first digits: the 2020 spending lines fit", () => {
  const result = firstDigits(amounts);
  assert.equal(result.total, spending.length);
  assert.equal(result.verdict, "fits");
});
test("first digits: reads amounts as people paste them", () => {
  assert.deepEqual(parseAmounts("RM 1,250.00\n(45.10)\t-7\n0.00 300"), [1250, -45.1, -7, 300]);
  assert.deepEqual(parseAmounts("nothing here"), []);
});

test("sample: factor is 3.0 at 95%", () => assert.equal(confidenceFactor(0.95).toFixed(1), "3.0"));
test("sample: same seed, same sample", () => {
  const options = { tolerable: 500_000_000_00, confidence: 0.95, seed: "2020" };
  assert.deepEqual(sampleByValue(amounts, options), sampleByValue(amounts, options));
  assert.notEqual(seeded("2020"), seeded("2021"));
});
test("sample: agrees with counting every selection point", () => {
  for (const seed of ["a", "b", "c", "2020"]) {
    const { interval, start, picks } = sampleByValue(amounts, { tolerable: 500_000_000_00, confidence: 0.9, seed });
    let end = 0;
    const slow = amounts.flatMap((amount, index) => {
      const from = end;
      end += amount;
      let hits = 0;
      for (let k = Math.max(0, Math.floor((from - start) / interval)); start + k * interval <= end; k++) {
        if (start + k * interval > from) hits += 1;
      }
      return hits ? [{ index, hits }] : [];
    });
    assert.deepEqual(picks, slow);
    amounts.forEach((amount, index) => {
      if (amount >= interval) assert.ok(picks.some((pick) => pick.index === index), "an item over the interval was missed");
    });
  }
});
test("sample: skips credits, and refuses an impossible limit", () => {
  assert.deepEqual(sampleByValue([-500, 0, 10], { tolerable: 30, confidence: 0.95, seed: "x" }).picks.map((p) => p.index), [2]);
  assert.throws(() => sampleByValue([1], { tolerable: 0, confidence: 0.95, seed: "x" }), RangeError);
});

const line = (date: string, sen: number) => ({ date, text: "", sen });
test("reconcile: pairs the closest date and uses each line once", () => {
  const result = reconcile([line("2026-11-05", 100)], [line("2026-11-02", 100), line("2026-11-04", 100)]);
  assert.deepEqual(result.pairs, [[0, 1]]);
  assert.deepEqual(result.items, [{ reason: "timing", ledger: 0, sen: -100 }]);
});
test("reconcile: the items always explain the whole difference", () => {
  const bank = [line("2026-11-01", 500), line("2026-11-11", -18650), line("2026-11-27", -1200)];
  const ledger = [line("2026-11-01", 500), line("2026-11-10", -16850), line("2026-11-30", -127500)];
  const { items, difference } = reconcile(bank, ledger);
  assert.deepEqual(items.map((item) => item.reason), ["swapped", "post", "timing"]);
  assert.equal(items.reduce((sum, item) => sum + item.sen, 0), difference);
});
test("reconcile: leaves lines too far apart alone", () => {
  assert.deepEqual(reconcile([line("2026-11-01", 5)], [line("2026-11-20", 5)]).pairs, []);
});
test("reconcile: spots swapped digits only", () => {
  assert.ok(isSwapped(-18650, -16850));
  assert.ok(!isSwapped(18650, -16850));
  assert.ok(!isSwapped(100, 200));
  assert.ok(!isSwapped(123, 321));
});
test("reconcile: reads pasted rows", () => {
  assert.deepEqual(parseLines('date,text,amount\n2026-11-04, Rent, "-2,800.00"\n2026-11-05\tFee\t(12.5)'), [
    { date: "2026-11-04", text: "Rent", sen: -280000 },
    { date: "2026-11-05", text: "Fee", sen: -1250 },
  ]);
  assert.throws(() => parseLines("2026-11-04,Rent,1\nnot a row"), /Row 2/);
});

test("relief: matches the tax LHDN publishes on the first RM2,000,000", () => assert.equal(taxOn(2_000_000, tax.bands), 528_400));
test("relief: the rebate stops above its limit and never goes below zero", () => {
  assert.equal(assess(44_000, [], tax).tax, 200);
  assert.ok(assess(44_001, [], tax).tax > 600);
  assert.deepEqual(assess(12_000, [], tax), { chargeable: 3000, tax: 0 });
  assert.deepEqual(assess(5000, [2500], tax), { chargeable: 0, tax: 0 });
});

test("coding: finds the money and the account", () => {
  assert.deepEqual(codeLine("Grab to client RM 23.40"), { text: "Grab to client", sen: 2340, debit: "Travel", credit: "Bank", because: "grab" });
  assert.equal(codeLine("RM 1,200 office rent 2026")?.sen, 120000);
  assert.equal(codeLine("Lunch for 4 86.50")?.sen, 8650);
});
test("coding: money in goes the other way round", () => {
  const entry = codeLine("Received from customer 500");
  assert.deepEqual([entry?.debit, entry?.credit], ["Bank", "Sales"]);
});
test("coding: matches whole words, and admits when it doesn't know", () => {
  assert.equal(codeLine("Parental leave cover 100")?.debit, "Suspense");
  assert.equal(codeLine("no amount here"), null);
  assert.equal(codeLine(""), null);
});
test("prepaid: the parts add up and nothing is left at the end", () => {
  for (const [sen, months] of [[1_950_000, 12], [100, 7], [1, 3]] as const) {
    const parts = spread(sen, months, "2026-11");
    assert.equal(parts.reduce((sum, part) => sum + part.sen, 0), sen);
    assert.equal(parts.at(-1)?.left, 0);
  }
  assert.deepEqual(spread(300, 3, "2026-11").map(({ month }) => month), ["2026-11", "2026-12", "2027-01"]);
  assert.throws(() => spread(100, 0, "2026-11"), RangeError);
});
