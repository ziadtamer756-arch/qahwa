// Turns brewed gaps into a coffee menu: dishes (services) with three sizes,
// side items (the priced answers to recurring needs), and a bonus.
// Prices come from price.js, so every number carries its hours, its rate band
// and that band's source.
import { estimate } from "./price.js";
import { roundNice } from "./text.js";

const MAX_DISHES = 6;

const DRINKS = [
  { id: "espresso", ar: "إسبريسو", en: "Espresso", note_ar: "أصغر نطاق: التسليمات الأساسية بس", note_en: "Smallest scope: the core deliverables only" },
  { id: "latte", ar: "لاتيه", en: "Latte", note_ar: "النطاق المتوسط: التسليمات + ملفات مصدرية + جولتين مراجعة", note_en: "Mid scope: deliverables + source files + two revision rounds" },
  { id: "turkish", ar: "تركي", en: "Turkish", note_ar: "النطاق الكامل: كل حاجة + دليل استخدام + دعم ٣٠ يوم", note_en: "Full scope: everything + a usage guide + 30 days of support" },
];

function sideMultiplier(id) {
  switch (id) {
    case "fast_turnaround":
      return { kind: "percent", value: 0.4, ar: "+٤٠٪ على سعر الطبق", en: "+40% of the dish price" };
    case "unlimited_revisions":
      return { kind: "percent", value: 0.15, ar: "+١٥٪ للجولة", en: "+15% per round" };
    case "bilingual":
      return { kind: "percent", value: 0.15, ar: "+١٥٪", en: "+15%" };
    case "free_sample":
      return { kind: "percent", value: 0.2, ar: "٢٠٪ من سعر الطبق", en: "20% of the dish price" };
    case "retainer":
      return { kind: "multiple", value: 3, ar: "×٣ سعر الطبق شهريًا", en: "3x the dish price per month" };
    default:
      return { kind: "percent", value: 0, ar: "", en: "" };
  }
}

export function buildMenu({ brew, taxonomy, benchmarks, form }) {
  const dishes = [];
  const seen = new Set();
  // Opportunity = demand on the board / competition on the board.
  const scored = [...brew.supplyGaps]
    .map((g) => ({ ...g, score: g.listings * (1 / (1 + (g.medianProposals ?? 0))) }))
    .sort((a, b) => b.score - a.score || a.medianProposals - b.medianProposals);
  // A full identity already contains the logo; a reel is the packaged form of
  // a video edit. Keep the one a client would order.
  const ids = new Set(scored.map((g) => g.serviceId));
  const gapsForDishes = scored.filter((g) => {
    if (ids.has("brand_identity") && g.serviceId === "logo") return false;
    if (ids.has("reel") && g.serviceId === "video_edit") return false;
    return true;
  });

  for (const gap of gapsForDishes.slice(0, MAX_DISHES)) {
    if (seen.has(gap.serviceId)) continue;
    seen.add(gap.serviceId);
    const svc = taxonomy.services.find((s) => s.id === gap.serviceId);
    if (!svc) continue;

    const est = estimate({
      extraction: {
        deliverables: [{ serviceId: svc.id, quantity: 1, quantitySource: "menu" }],
        flags: [],
        revisions: { state: "unknown", value: null },
        deadline: { days: null },
        budget: { usd: null },
      },
      taxonomy,
      benchmarks,
      region: form.region,
      level: form.level,
    });

    const bonusGap = brew.patternGaps.find((g) => ["fast_turnaround", "retainer", "bilingual"].includes(g.id));
    dishes.push({
      id: "dish_" + svc.id,
      serviceId: svc.id,
      gapId: gap.id,
      name_ar: svc.ar,
      name_en: svc.en,
      why_ar: gap.gap_ar,
      why_en: gap.gap_en,
      evidence: gap.evidence,
      demand: { listings: gap.listings, medianProposals: gap.medianProposals },
      hours: est.hours,
      band: est.band,
      rate: est.rate,
      warnings: est.warnings,
      assumptions: est.assumptions,
      sizes: DRINKS.map((d, i) => ({
        ...d,
        agentPrice: [est.price.min, est.price.likely, est.price.max][i],
      })),
      bonus_ar: bonusGap ? bonusGap.side_ar || "شاي" : "شاي",
      bonus_en: bonusGap ? bonusGap.side_en || "tea" : "tea",
    });
  }

  const lattePrices = dishes.map((d) => d.sizes[1].agentPrice).sort((a, b) => a - b);
  const medianLatte = lattePrices.length ? lattePrices[Math.floor(lattePrices.length / 2)] : 0;
  const sides = brew.patternGaps
    .filter((g) => g.side_ar)
    .map((g) => {
      const ref = dishes[0];
      const mult = sideMultiplier(g.id);
      const base = medianLatte;
      const price = mult.kind === "multiple" ? roundNice(base * mult.value) : roundNice(base * mult.value);
      return {
        id: "side_" + g.id,
        gapId: g.id,
        name_ar: g.side_ar,
        name_en: g.side_en,
        price,
        priceNote_ar: mult.ar,
        priceNote_en: mult.en,
        baseDish: ref ? ref.id : null,
        why_ar: g.gap_ar,
        why_en: g.gap_en,
        evidence: g.evidence,
        count: g.count,
      };
    });

  return { dishes, sides, crowded: brew.crowded };
}

export function renderMenuMarkdown({ menu, form, lang, decisions, runId, generatedAt }) {
  const ar = lang !== "en";
  const out = [];
  out.push(ar ? "# منيو على القهوة ☕" : "# The Qahwa menu ☕");
  out.push("");
  out.push(ar ? `_آخر تحديث: ${generatedAt} · نسخة ${runId}_` : `_Updated: ${generatedAt} · build ${runId}_`);
  out.push("");
  out.push(ar ? "**كل طبق = خدمة. كل مقاس = نطاق. السعر معلن، ومفيش مزاد.**" : "**Every dish is a service. Every size is a scope. Prices are published, no bidding.**");
  out.push("");
  for (const dish of menu.dishes) {
    if (decisions && decisions.droppedDishes && decisions.droppedDishes[dish.id]) continue;
    out.push(`## ${ar ? dish.name_ar : dish.name_en}`);
    out.push("");
    out.push(ar ? `_${dish.why_ar}_` : `_${dish.why_en}_`);
    out.push("");
    out.push(ar ? "| المقاس | النطاق | السعر |" : "| Size | Scope | Price |");
    out.push("| --- | --- | --- |");
    for (const size of dish.sizes) {
      const price = (decisions && decisions.prices && decisions.prices[dish.id + ":" + size.id]) || size.agentPrice;
      out.push(`| ${ar ? size.ar : size.en} | ${ar ? size.note_ar : size.note_en} | $${Number(price).toLocaleString("en-US")} |`);
    }
    out.push("");
    out.push(ar ? `**بونص:** ${dish.bonus_ar}` : `**Bonus:** ${dish.bonus_en}`);
    out.push("");
  }
  if (menu.sides.length) {
    out.push(ar ? "## بنود جانبية" : "## Side items");
    out.push("");
    for (const side of menu.sides) {
      if (decisions && decisions.droppedSides && decisions.droppedSides[side.id]) continue;
      const price = (decisions && decisions.sidePrices && decisions.sidePrices[side.id]) || side.price;
      out.push(ar ? `- **${side.name_ar}** — $${price} (${side.priceNote_ar})` : `- **${side.name_en}** - $${price} (${side.priceNote_en})`);
    }
    out.push("");
  }
  if (decisions && decisions.reason) {
    out.push(ar ? `> ملاحظة صاحب المشروع: ${decisions.reason}` : `> Owner's note: ${decisions.reason}`);
    out.push("");
  }
  out.push(ar ? "_كل سعر مبني على ساعات تقديرية × بندج سعري بمصدره، والمراجعة البشرية هي اللي اعتمدت الرقم النهائي._" : "_Every price is estimated hours times a sourced rate band, and a human approved the final number._");
  return out.join("\n");
}
