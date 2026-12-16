// The agent run: parse the pasted board, brew the gaps, build the menu,
// then stop. Pricing a dish is the agent's job; approving a price is the human's.
import { parseListings } from "./listings.js";
import { brewGaps } from "./brew.js";
import { buildMenu } from "./menu.js";
import { buildGapPrompt } from "./extract.model.js";
import { callModel, parseJsonLoose } from "./providers.js";
import { normalize } from "./text.js";

function rid() {
  const s = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 8; i++) out += s[Math.floor(Math.random() * s.length)];
  return "QH-" + out;
}

// A model gap survives only if its evidence really is in the board.
function evidenceIsReal(evidence, boardNorm) {
  if (!evidence || evidence.length < 10) return false;
  const probe = normalize(evidence).replace(/\s+/g, " ").trim().slice(0, 60);
  const hay = normalize(boardNorm).replace(/\s+/g, " ");
  return hay.includes(probe);
}

export async function runAgent({ board, form, mode = "rules", provider = "none", apiKey = "", model = "", data, fetchImpl, onStep }) {
  const started = Date.now();
  const runId = rid();
  const steps = [];
  const errors = [];
  let modelMeta = null;
  let rejectedModelGaps = 0;

  const step = (id, status, detail) => {
    const s = { id, status, detail: detail || "", at: Date.now() - started };
    steps.push(s);
    if (onStep) onStep(s);
  };

  step("parse", "running", `${String(board || "").length} chars pasted`);
  const listings = parseListings(board || "", data.taxonomy);
  const unparsed = listings.filter((l) => l.services.length === 0).length;
  step("parse", "done", `${listings.length} listing(s), ${listings.length - unparsed} mapped to a service`);

  step("brew", "running");
  const brew = brewGaps(listings, data.taxonomy);
  step("brew", "done", `${brew.supplyGaps.length} supply gap(s), ${brew.patternGaps.length} pattern gap(s), ${brew.crowded.length} crowded`);

  if (mode === "model" && provider !== "none") {
    step("model", "running", provider);
    const known = brew.patternGaps.map((g) => g.id);
    const { system, user } = buildGapPrompt(board, data.taxonomy, known);
    try {
      const res = await callModel({ provider, apiKey, model, system, user, fetchImpl });
      modelMeta = { provider: res.provider, model: res.model, usage: res.usage };
      const parsed = parseJsonLoose(res.content);
      const boardNorm = board || "";
      let added = 0;
      for (const g of (parsed.gaps || []).slice(0, 3)) {
        if (!evidenceIsReal(g.evidence, boardNorm)) {
          rejectedModelGaps += 1;
          continue;
        }
        brew.patternGaps.push({
          id: "model_" + (added + 1),
          kind: "model",
          severity: g.severity || "medium",
          count: 1,
          ar: g.title_ar || g.title_en || "جاب من الموديل",
          en: g.title_en || g.title_ar || "model gap",
          gap_ar: g.gap_ar || g.gap_en || "",
          gap_en: g.gap_en || g.gap_ar || "",
          offer_ar: g.offer_ar || "",
          offer_en: g.offer_en || "",
          side_ar: "",
          side_en: "",
          evidence: [g.evidence],
        });
        added += 1;
      }
      step("model", "done", `${added} gap(s) accepted, ${rejectedModelGaps} rejected (evidence not in board)`);
    } catch (e) {
      errors.push(e.message);
      step("model", "fallback", "model failed, rules only: " + e.message);
    }
  } else {
    step("model", "skipped", "rule engine only (no model)");
  }

  step("menu", "running");
  const menu = buildMenu({ brew, taxonomy: data.taxonomy, benchmarks: data.benchmarks, form });
  step("menu", "done", `${menu.dishes.length} dish(es), ${menu.sides.length} side item(s)`);

  step("checkpoint", "waiting", "human approval required before anything is published");

  const audit = {
    runId,
    startedAt: new Date(started).toISOString(),
    ms: Date.now() - started,
    mode,
    provider: mode === "model" ? provider : "none",
    model: modelMeta ? modelMeta.model : null,
    usage: modelMeta ? modelMeta.usage : null,
    rejectedModelGaps,
    listings: listings.length,
    mappedListings: listings.length - unparsed,
    supplyGaps: brew.supplyGaps.length,
    patternGaps: brew.patternGaps.length,
    crowded: brew.crowded.length,
    dishes: menu.dishes.length,
    sides: menu.sides.length,
    inputChars: String(board || "").length,
    steps,
    errors,
    region: form.region,
    level: form.level,
    benchmarkVersion: data.benchmarks.version,
    taxonomyVersion: data.taxonomy.version,
  };

  return { runId, listings, brew, menu, audit };
}
