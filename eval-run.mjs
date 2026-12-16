// In-house evaluation. Measures, on labelled boards, what the agent finds and
// what it misses. It is a regression harness, not an independent benchmark.
import { readFile } from "node:fs/promises";
import { loadData } from "./data.js";
import { runAgent } from "./pipeline.js";

const data = await loadData();
const boards = JSON.parse(await readFile(new URL("./eval-boards.json", import.meta.url), "utf8"));

const pr = (tp, fp, fn) => ({
  precision: tp + fp === 0 ? null : +(tp / (tp + fp)).toFixed(2),
  recall: tp + fn === 0 ? null : +(tp / (tp + fn)).toFixed(2),
});

let agg = { supply: { tp: 0, fp: 0, fn: 0 }, pattern: { tp: 0, fp: 0, fn: 0 }, crowded: { tp: 0, fp: 0, fn: 0 } };
const rows = [];

for (const b of boards) {
  const board = b.file ? await readFile(b.file, "utf8") : b.text;
  const res = await runAgent({ board, form: { region: "mena", level: "beginner" }, mode: "rules", data });
  const got = {
    supply: res.brew.supplyGaps.map((g) => g.serviceId),
    pattern: res.brew.patternGaps.map((g) => g.id),
    crowded: res.brew.crowded.map((g) => g.serviceId),
  };
  const row = { id: b.id, ms: res.audit.ms, listings: res.audit.listings, mapped: res.audit.mappedListings, dishes: res.menu.dishes.length, sides: res.menu.sides.length };
  for (const k of ["supply", "pattern", "crowded"]) {
    const exp = new Set(b.expect[k] || []);
    const act = new Set(got[k]);
    const tp = [...act].filter((x) => exp.has(x)).length;
    const fp = [...act].filter((x) => !exp.has(x)).length;
    const fn = [...exp].filter((x) => !act.has(x)).length;
    agg[k].tp += tp; agg[k].fp += fp; agg[k].fn += fn;
    row[k] = { ...pr(tp, fp, fn), missed: [...exp].filter((x) => !act.has(x)), extra: [...act].filter((x) => !exp.has(x)) };
  }
  // price sanity: sizes strictly increasing, all positive
  row.priceSanity = res.menu.dishes.every((d) => {
    const p = d.sizes.map((s) => s.agentPrice);
    return p[0] > 0 && p[0] <= p[1] && p[1] <= p[2];
  });
  rows.push(row);
}

const summary = {
  boards: rows.length,
  totalMs: rows.reduce((a, r) => a + r.ms, 0),
  medianMs: rows.map((r) => r.ms).sort((a, b) => a - b)[Math.floor(rows.length / 2)],
  mappingRate: +(rows.reduce((a, r) => a + r.mapped, 0) / Math.max(1, rows.reduce((a, r) => a + r.listings, 0))).toFixed(3),
  priceSanity: rows.filter((r) => r.priceSanity).length + "/" + rows.length,
  supply: pr(agg.supply.tp, agg.supply.fp, agg.supply.fn),
  pattern: pr(agg.pattern.tp, agg.pattern.fp, agg.pattern.fn),
  crowded: pr(agg.crowded.tp, agg.crowded.fp, agg.crowded.fn),
};

console.log("board".padEnd(22), "ms".padStart(4), "list".padStart(5), "dish".padStart(5), "supply".padStart(12), "pattern".padStart(12));
for (const r of rows) {
  const f = (x) => `${x.precision ?? "-"}/${x.recall ?? "-"}`;
  console.log(r.id.padEnd(22), String(r.ms).padStart(4), String(r.listings).padStart(5), String(r.dishes).padStart(5), f(r.supply).padStart(12), f(r.pattern).padStart(12));
  for (const k of ["supply", "pattern", "crowded"]) {
    if (r[k].missed.length) console.log("   missed " + k + ":", r[k].missed.join(", "));
    if (r[k].extra.length) console.log("   extra  " + k + ":", r[k].extra.join(", "));
  }
}
console.log("\nSUMMARY", JSON.stringify(summary, null, 1));
await import("node:fs/promises").then((fs) => fs.writeFile("eval-results.json", JSON.stringify({ summary, rows }, null, 2)));
