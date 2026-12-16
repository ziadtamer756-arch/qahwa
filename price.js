// Pricing engine. Hours are team priors (editable by the human), rates come
// from the sourced benchmark file. Nothing here decides a price: it produces a
// band, the assumptions behind it, and the warnings that question it.
import { roundNice } from "./text.js";

export const REGIONS = [
  { id: "mena", ar: "السوق العربي (مصر/الخليج)", en: "Arabic market (Egypt/Gulf)" },
  { id: "global", ar: "سوق عالمي (عميل بره)", en: "Global market (client abroad)" },
];

export const LEVELS = [
  { id: "beginner", ar: "مبتدئ (أول مشاريع)", en: "Beginner (first projects)" },
  { id: "mid", ar: "خبرة ٢-٥ سنين", en: "2-5 years" },
  { id: "senior", ar: "خبرة عالية", en: "Senior" },
];

const BAND_MAP = {
  mena: { beginner: "mena_entry", mid: "mena_mid", senior: "mena_mid" },
  global: { beginner: "global_marketplace", mid: "global_mid", senior: "us_design_top" },
};

export function pickBand(benchmarks, region, level) {
  const id = (BAND_MAP[region] || BAND_MAP.mena)[level] || "mena_entry";
  return benchmarks.rate_bands.find((b) => b.id === id) || benchmarks.rate_bands[0];
}

export function estimate({ extraction, taxonomy, benchmarks, region, level }) {
  const band = pickBand(benchmarks, region, level);
  const lines = [];
  let hMin = 0;
  let hLikely = 0;
  let hMax = 0;

  for (const d of extraction.deliverables) {
    const svc = taxonomy.services.find((s) => s.id === d.serviceId);
    if (!svc) continue;
    const qty = d.quantity || 1;
    hMin += svc.hours.min * qty;
    hLikely += svc.hours.likely * qty;
    hMax += svc.hours.max * qty;
    lines.push({
      serviceId: svc.id,
      label_ar: svc.ar,
      label_en: svc.en,
      quantity: qty,
      hours: { min: svc.hours.min * qty, likely: svc.hours.likely * qty, max: svc.hours.max * qty },
      quantitySource: d.quantitySource,
    });
  }

  const flagIds = new Set(extraction.flags.map((f) => f.id));
  const multipliers = [];
  if (flagIds.has("rush") || (extraction.deadline.days != null && extraction.deadline.days <= 2)) {
    multipliers.push({ id: "rush", factor: 1.25, ar: "استعجال: +٢٥٪", en: "Rush: +25%" });
  }
  if (extraction.revisions.state === "unlimited") {
    multipliers.push({ id: "unlimited_revisions", factor: 1.4, ar: "مراجعات غير محدودة: +٤٠٪", en: "Unlimited revisions: +40%" });
  } else if (extraction.revisions.value != null && extraction.revisions.value > 2) {
    multipliers.push({ id: "extra_revisions", factor: 1.1, ar: "أكتر من جولتين مراجعة: +١٠٪", en: "More than two revision rounds: +10%" });
  }
  const factor = multipliers.reduce((a, m) => a * m.factor, 1);
  hMin *= factor;
  hLikely *= factor;
  hMax *= factor;

  const rate = { min: band.usd_hour[0], likely: band.usd_hour[1], max: band.usd_hour[2] };
  const raw = { min: hMin * rate.min, likely: hLikely * rate.likely, max: hMax * rate.max };
  const price = { min: roundNice(raw.min), likely: roundNice(raw.likely), max: roundNice(raw.max) };

  for (const line of lines) {
    line.price = {
      min: roundNice(line.hours.min * factor * rate.min),
      likely: roundNice(line.hours.likely * factor * rate.likely),
      max: roundNice(line.hours.max * factor * rate.max),
    };
  }

  const warnings = [];
  for (const line of lines) {
    const anchor = (benchmarks.project_anchors || []).find((a) => a.service === line.serviceId && a.region === region);
    if (!anchor) continue;
    const perUnitLikely = line.price.likely / Math.max(1, line.quantity);
    if (perUnitLikely > anchor.usd_total[2] * 1.5) {
      warnings.push({
        id: "above_anchor",
        ar: `تقديرك لـ«${line.label_ar}» أعلى من البندج اللي اتشاف (${anchor.usd_total[0]}-${anchor.usd_total[2]}$). ده مش غلط بالضرورة: لو العميل شركة أو خليجي، ده طبيعي. لو عميل فردي جاي من منصة، استنى مقاومة على السعر.`,
        en: `Your estimate for "${line.label_en}" sits above the observed band (USD ${anchor.usd_total[0]}-${anchor.usd_total[2]}). Not necessarily wrong: normal for a company or Gulf client, likely to meet price resistance from an individual coming off a marketplace.`,
        anchor,
      });
    } else if (perUnitLikely < anchor.usd_total[0] * 0.5) {
      warnings.push({
        id: "below_anchor",
        ar: `تقديرك لـ«${line.label_ar}» أقل من نص أقل رقم اتشاف في السوق. ده سعر بيجيب شغل وبيخسر فلوس.`,
        en: `Your estimate for "${line.label_en}" is under half the lowest observed market figure. That price wins work and loses money.`,
        anchor,
      });
    }
  }
  if (band.confidence === "low") {
    warnings.push({
      id: "low_confidence_band",
      ar: "الـband السعري ده ثقته منخفضة: مبني على بندجات عملاء معلنة مش على أسعار فريلانسرز متسجلة. اعتبره أرضية، مش سعر.",
      en: "This rate band has low confidence: it comes from posted client budgets, not recorded freelancer rates. Treat it as a floor, not a price.",
    });
  }
  if (extraction.budget.usd != null && extraction.budget.usd < price.min * 0.8) {
    warnings.push({
      id: "budget_below_estimate",
      ar: `العميل ذكر ميزانية ${extraction.budget.usd}$، وتقديرك بيبدأ من ${price.min}$. الفرق ده أهم من السعر نفسه: يا تصغّر الأسكوب، يا تعتذر.`,
      en: `The client mentioned a USD ${extraction.budget.usd} budget and your estimate starts at USD ${price.min}. That gap matters more than the price: shrink the scope or decline.`,
    });
  }

  const assumptions = [
    {
      id: "hours_prior",
      ar: `الساعات جاية من تقدير الفريق لكل نوع شغل: ${lines.map((l) => `${l.label_ar} ${l.hours.likely}س`).join(" + ")}. ده أول رقم لازم تشك فيه لو الشغل مختلف.`,
      en: `Hours come from the team's prior per work type: ${lines.map((l) => `${l.label_en} ${l.hours.likely}h`).join(" + ")}. This is the first number to challenge if the work differs.`,
      confidence: "team estimate",
    },
    {
      id: "rate_band",
      ar: `الـband السعري: ${band.ar} — ${rate.min}-${rate.max}$/ساعة (مصدره: ${band.sources.join(", ")})، وثقته ${band.confidence}.`,
      en: `Rate band: ${band.en} - USD ${rate.min}-${rate.max}/h (sources: ${band.sources.join(", ")}), confidence ${band.confidence}.`,
      confidence: band.confidence,
    },
    {
      id: "revisions",
      ar: extraction.revisions.state === "unknown" ? "المراجعات مش مذكورة في البريف، فافترضت جولتين." : extraction.revisions.state === "unlimited" ? "البريف بيقول مراجعات غير محدودة، فدخلت +٤٠٪ على السعر." : `افترضت ${extraction.revisions.value} جولة مراجعة.`,
      en: extraction.revisions.state === "unknown" ? "Revisions were not mentioned, so two rounds are assumed." : extraction.revisions.state === "unlimited" ? "The brief says unlimited revisions, so the price carries +40%." : `${extraction.revisions.value} revision round(s) assumed.`,
      confidence: extraction.revisions.state === "unknown" ? "assumption" : "stated in brief",
    },
    {
      id: "excludes",
      ar: "السعر مش شامل: حقوق استخدام مدفوعة، إعلانات، طباعة، أو صيغ إضافية غير مذكورة.",
      en: "The price excludes: paid usage rights, ads, print, or extra formats not listed.",
      confidence: "scope boundary",
    },
  ];

  return { band, rate, hours: { min: hMin, likely: hLikely, max: hMax }, price, lines, multipliers, assumptions, warnings, region, level };
}
