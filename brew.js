// The gap brewer. Two kinds of gap, both from evidence the user pasted:
//  - supply gaps: a service that keeps being requested with very few proposals
//  - pattern gaps: a need that repeats across listings and that no marketplace
//    productises (rush delivery, revisions, retainer, proof, price transparency)
import { normalize, lower } from "./text.js";
import { boardStats } from "./listings.js";

export const PATTERN_RULES = [
  {
    id: "fast_turnaround",
    severity: "high",
    re: /(مستعجل|مستعجلة|ضروري النهاردة|خلال 24 ساعة|خلال ٢٤|asap|urgent|within 24|بأسرع وقت)/i,
    ar: "تسليم مستعجل متكرر",
    en: "Rush delivery keeps showing up",
    gap_ar: "ناس محتاجة الشغل في يوم أو اتنين، ومفيش بند في المنيو بيقول السعر بيزيد كام مقابل السرعة.",
    gap_en: "Clients need work in a day or two, and no marketplace prices that speed as a line item.",
    offer_ar: "مقاس «إسبريسو»: تسليم ٤٨ ساعة بزيادة معلنة",
    offer_en: "Espresso size: 48-hour delivery at a published premium",
    side_ar: "ترقية استعجال (+٤٠٪)",
    side_en: "Rush upgrade (+40%)",
  },
  {
    id: "unlimited_revisions",
    severity: "high",
    re: /(مراجعات غير محدودة|تعديلات غير محدودة|لحد ما يعجب|unlimited revisions|until (i|we) like)/i,
    ar: "طلب مراجعات غير محدودة",
    en: "Unlimited revisions requested",
    gap_ar: "العملاء بيطلبوا مراجعات غير محدودة لأنهم مش لاقيين بند واضح للمراجعات. الفريلانسر بيخسر، والعميل بيحس إنه مش عارف السعر النهائي.",
    gap_en: "Clients ask for unlimited revisions because no listing prices revisions clearly. The freelancer loses, and the client never knows the real total.",
    offer_ar: "بند جانبي: جولة مراجعة إضافية بسعر ثابت",
    offer_en: "Side item: one extra revision round at a fixed price",
    side_ar: "جولة مراجعة إضافية",
    side_en: "Extra revision round",
  },
  {
    id: "retainer",
    severity: "high",
    re: /(شغل مستمر|شهري|كل شهر|تقرير أسبوعي|تقرير شهري|retainer|ongoing|monthly|per month)/i,
    ar: "شغل مستمر وتقارير دورية",
    en: "Ongoing work and recurring reports",
    gap_ar: "فيه طلب على شغل مستمر مش مشروع لمرة واحدة، والمنصات كلها بتسعّر بالمشروع.",
    gap_en: "There is demand for ongoing work, not one-off projects, and marketplaces only price projects.",
    offer_ar: "اشتراك شهري (قهوة الصبح): عدد ساعات ثابت كل شهر",
    offer_en: "Monthly subscription: a fixed block of hours each month",
    side_ar: "اشتراك شهري",
    side_en: "Monthly retainer",
  },
  {
    id: "price_transparency",
    severity: "high",
    re: /(الأسعار مش واضحة|مش عارف السعر|مش عارف أسعّر|كم السعر|كام السعر|السعر كام|بكام|أعرف السعر|اعرف السعر|حد يقولي السعر|how much|price not clear|pricing)/i,
    ar: "السعر مش واضح للعميل",
    en: "Price is not visible to the client",
    gap_ar: "العميل بيسأل «كام؟» قبل أي حاجة، والمنصات بتخفيه عشان تفتح مزاد عروض. ده بالظبط اللي المنيو بيحله.",
    gap_en: "Clients ask \"how much\" before anything else, and marketplaces hide the number to open a bidding war. A published menu is the answer.",
    offer_ar: "سعر معلن لكل مقاس، بدون مزاد",
    offer_en: "A published price per size, no bidding",
    side_ar: "سعر معلن",
    side_en: "Published price",
  },
  {
    id: "free_sample",
    severity: "medium",
    re: /(عينة مجانية|شغل تجريبي|تجربة مجانية|free sample|test task|unpaid test)/i,
    ar: "طلب عينة مجانية قبل الاتفاق",
    en: "Free sample requested before agreement",
    gap_ar: "العملاء بيطلبوا عينة مجانية، والفريلانسر مش عنده طريقة ياخد فلوس على التجربة.",
    gap_en: "Clients ask for a free sample and the freelancer has no way to charge for a trial.",
    offer_ar: "«تذوق»: عينة مدفوعة صغيرة بسعر ثابت",
    offer_en: "\"Taste\": a small paid sample at a fixed price",
    side_ar: "عينة مدفوعة (تذوق)",
    side_en: "Paid sample (taste)",
  },
  {
    id: "bilingual",
    severity: "medium",
    re: /(عربي وإنجليزي|عربي وانجليزي|بالعربي والانجليزي|bilingual|arabic and english|both languages)/i,
    ar: "تسليم بلغتين",
    en: "Bilingual delivery requested",
    gap_ar: "فيه طلب على تسليم بالعربي والإنجليزي مع بعض، ومحدش بيسعّره كبند.",
    gap_en: "Some clients need Arabic and English together, and nobody prices it as a line.",
    offer_ar: "بند جانبي: نسخة إنجليزية معتمدة",
    offer_en: "Side item: an approved English version",
    side_ar: "نسخة إنجليزية",
    side_en: "English version",
  },
  {
    id: "proof_needed",
    severity: "medium",
    re: /(محتاج أشوف شغلك|أعمال سابقة|بورتفوليو|portfolio|previous work|show me your work)/i,
    ar: "العميل عايز دليل شغل قبل الطلب",
    en: "Client wants proof before ordering",
    gap_ar: "قبل ما يطلب، العميل عايز يشوف شغل حقيقي. المنيو من غير صور شغل بيخسّر طلبات.",
    gap_en: "Before ordering, the client wants to see real work. A menu without samples loses orders.",
    offer_ar: "كل طبق معاه عيّنة من شغل حقيقي",
    offer_en: "Every dish ships with a real work sample",
    side_ar: "",
    side_en: "",
  },
];

function snippetOf(text, index, length) {
  const pad = 30;
  const start = Math.max(0, index - pad);
  const end = Math.min(text.length, index + length + pad);
  return (start > 0 ? "…" : "") + text.slice(start, end).replace(/\s+/g, " ").trim() + (end < text.length ? "…" : "");
}

export function brewGaps(listings, taxonomy) {
  const stats = boardStats(listings);
  const serviceIds = new Set(stats.map((r) => r.serviceId));
  const supplyGaps = [];
  const crowded = [];

  for (const row of stats) {
    const svc = taxonomy.services.find((s) => s.id === row.serviceId);
    if (!svc) continue;
    // An identity listing that mentions a logo is not two gaps, and a reel is
    // the packaged form of a video edit. Keep what the client orders.
    if (serviceIds.has("brand_identity") && row.serviceId === "logo") continue;
    if (serviceIds.has("reel") && row.serviceId === "video_edit") continue;
    if (row.medianProposals == null) continue;
    if (row.medianProposals <= 3) {
      supplyGaps.push({
        id: "supply_" + row.serviceId,
        kind: "supply",
        serviceId: row.serviceId,
        severity: row.medianProposals <= 1 ? "high" : "medium",
        listings: row.listings,
        medianProposals: row.medianProposals,
        ar: `${svc.ar}: ${row.listings} طلب في اللستة، وميديان العروض ${row.medianProposals}`,
        en: `${svc.en}: ${row.listings} request(s) on this board, median ${row.medianProposals} proposal(s)`,
        gap_ar: `الخدمة دي مطلوبة على اللستة اللي لزقتها، والعروض عليها قليلة (${row.medianProposals}). يعني فيه فرصة إنك تبقى أول واحد بشعار واضح وسعر معلن.`,
        gap_en: `This service is being requested on the board you pasted, with few proposals (${row.medianProposals}). A published price and a clear dish makes you the first real answer.`,
        evidence: listings.filter((l) => l.services.includes(row.serviceId)).slice(0, 3).map((l) => l.title || l.text.slice(0, 90)),
      });
    } else if (row.medianProposals >= 15) {
      crowded.push({
        id: "crowded_" + row.serviceId,
        kind: "crowded",
        serviceId: row.serviceId,
        listings: row.listings,
        medianProposals: row.medianProposals,
        ar: `${svc.ar}: ${row.listings} طلب وميديان ${row.medianProposals} عرض — سوق مزنوق`,
        en: `${svc.en}: ${row.listings} request(s), median ${row.medianProposals} proposals - crowded`,
        gap_ar: "الخدمة دي عليها عروض كتير جدًا، فالسعر بينزل للأرض. متحطّهاش في المنيو كأول حاجة.",
        gap_en: "This service draws a flood of proposals and the price collapses. Do not lead your menu with it.",
        evidence: listings.filter((l) => l.services.includes(row.serviceId)).slice(0, 2).map((l) => l.title || l.text.slice(0, 90)),
      });
    }
  }

  const patternGaps = [];
  for (const rule of PATTERN_RULES) {
    const hits = [];
    for (const l of listings) {
      const norm = normalize(l.text);
      const m = rule.re.exec(norm);
      if (m) hits.push({ index: l.index, title: l.title, evidence: snippetOf(l.text, m.index, m[0].length) });
    }
    if (!hits.length) continue;
    patternGaps.push({
      id: rule.id,
      kind: "pattern",
      severity: hits.length >= 2 ? "high" : rule.severity,
      count: hits.length,
      ar: `${rule.ar} · ×${hits.length}`,
      en: `${rule.en} · x${hits.length}`,
      gap_ar: rule.gap_ar,
      gap_en: rule.gap_en,
      offer_ar: rule.offer_ar,
      offer_en: rule.offer_en,
      side_ar: rule.side_ar,
      side_en: rule.side_en,
      evidence: hits.slice(0, 3).map((h) => h.evidence),
    });
  }

  const coverage = listings.map((l) => ({
    index: l.index,
    title: l.title,
    proposals: l.proposals,
    services: l.services,
    matched: l.services.length > 0,
  }));

  return { stats, supplyGaps, patternGaps, crowded, coverage };
}
