import { loadData } from "./data.js";
import { runAgent } from "./pipeline.js";
import { renderMenuMarkdown } from "./menu.js";
import { REGIONS, LEVELS } from "./price.js";
import { PROVIDERS, getProvider } from "./providers.js";

const T = {
  ar: {
    brandSub: "برّاد الجابز",
    heroTitle: "المنيو بيتبني من الجابز، <span>والسعر بموافقتك</span>",
    heroLead: "الزق لستة شغل من أي موقع عمل حر. الـagent يطلّع الجابز اللي محدش بيسعّرها، ويحوّلها منيو قهوة: كل طبق خدمة، وكل مقاس نطاق، والسعر معلن. مفيش سعر بيتنشر قبل ما إنت توافق عليه.",
    paste: "١) الزق اللستة",
    pasteSub: "انسخ ٥-١٥ مشروع من أي موقع (مستقل، Upwork، أي حتة). سيب سطر فاضي بين كل مشروع والتاني.",
    samples: "عينة جاهزة:",
    formatHint: "بيفهم: عدد العروض على المشروع، لو المشروع مستعجل، لو طالب مراجعات غير محدودة، لو عايز شغل مستمر، ولو بيسأل عن السعر.",
    who: "٢) إنت مين في السوق",
    whoSub: "ده بيحدد الـband السعري اللي الـagent هيبني عليه. غلطته سهلة التصحيح، بس لازم تتقال.",
    region: "السوق",
    level: "خبرتك",
    advanced: "إعدادات متقدمة (الموديل)",
    mode: "وضع التشغيل",
    provider: "المزوّد (كله مجاني)",
    key: "مفتاح الـAPI (بيفضل في التاب ده بس)",
    keyHint: "المفتاح مبيتخزنش ومبيتبعتش لأي حتة غير مزوّده. مفيش مفتاح؟ سيب الوضع على rules وكل حاجة هتشتغل.",
    modelName: "اسم الموديل (لو حابب تغيّره)",
    runNote: "مفيش سعر بيتنشر قبل موافقتك.",
    timeline: "إيه اللي حصل",
    checkpoint: "٣) المراجعة البشرية — هنا الـagent بيقف",
    checkpointSub: "كل سعر شفته فوق اقتراح. عدّل اللي مش عاجبك، واكتب السبب. المنيو مش بيتنشر غير لما كل حاجة تبقى متغطية.",
    ownerNote: "ملاحظة تتحط على المنيو (اختياري)",
    publishNote: "لحد ما الشيك ليست تخلص، مفيش نشر.",
    footerNote: "Qahwa — HETIC AI Agents for Founders Challenge 2026 · كل رقم في المنيو مبني على ساعات تقديرية × بندج سعري بمصدره.",
    run: "▶ برّد الجابز",
    gapSupply: "جابز العرض (من اللستة نفسها)",
    gapPattern: "جابز متكررة في كلام العملاء",
    crowded: "خدمات مزنوقة — متنزلهاش في المنيو",
    coverage: "اللستة اللي اتقرت",
    menu: "المنيو المقترح",
    sides: "بنود جانبية",
    why: "ليه الطبق ده موجود",
    evidence: "الدليل من اللستة",
    demand: "طلبات / ميديان عروض",
    hours: "الساعات (تقدير الفريق)",
    band: "البندج",
    drop: "شيل من المنيو",
    reason: "ليه عدّلت السعر؟ (مطلوب)",
    check1: "فيه طبق واحد على الأقل في المنيو",
    check2: "كل سعر عدّلته ليه سبب مكتوب",
    check3: "قريت كل الجابز فوق",
    check4: "كل بند جانبي اتقرر (متحط أو متشالش)",
    publish: "انشر المنيو",
    menuTitle: "منيو على القهوة",
    menuSub: "كل طبق خدمة. كل مقاس نطاق. السعر معلن، ومفيش مزاد.",
    copyMd: "انسخ الماركداون",
    dlJson: "نزّل المنيو JSON",
    dlAudit: "نزّل سجل التشغيل",
    copied: "اتنسخ ✓",
    audit: "سجل التشغيل",
    rerun: "من الأول",
    newRun: "برّد لستة تانية",
    ackGaps: "قريت الجابز",
    sizeLegend: "إسبريسو = التسليمات الأساسية بس · لاتيه = + ملفات مصدرية وجولتين مراجعة · تركي = + دليل استخدام ودعم ٣٠ يوم",
    side: "بند جانبي",
    onMenu: "على المنيو",
  },
  en: {
    brandSub: "the gap brewer",
    heroTitle: "The menu is built from gaps. <span>The price is your call.</span>",
    heroLead: "Paste a board of freelance listings. The agent brews the gaps nobody prices and turns them into a coffee menu: every dish is a service, every size is a scope, every price is published. Nothing ships until you approve it.",
    paste: "1) Paste the board",
    pasteSub: "Copy 5-15 listings from any freelance site. Leave a blank line between listings.",
    samples: "Sample board:",
    formatHint: "It reads: proposal counts, rush language, unlimited revisions, retainer requests, and price questions.",
    who: "2) Where you sit in the market",
    whoSub: "This picks the rate band the agent prices from. Wrong is easy to fix, but it has to be said.",
    region: "Market",
    level: "Your experience",
    advanced: "Advanced (model)",
    mode: "Run mode",
    provider: "Provider (all free)",
    key: "API key (stays in this tab only)",
    keyHint: "The key is never stored and never sent anywhere except your provider. No key? Leave it on rules and everything still works.",
    modelName: "Model name (optional override)",
    runNote: "No price ships without your approval.",
    timeline: "What happened",
    checkpoint: "3) Human checkpoint - the agent stops here",
    checkpointSub: "Every price above is a proposal. Change what you disagree with, and say why. The menu does not publish until every line is covered.",
    ownerNote: "A note for the menu (optional)",
    publishNote: "Nothing publishes until the checklist is clean.",
    footerNote: "Qahwa - HETIC AI Agents for Founders Challenge 2026. Every menu number is estimated hours times a sourced rate band.",
    run: "▶ Brew the gaps",
    gapSupply: "Supply gaps (from the board itself)",
    gapPattern: "Patterns that repeat across listings",
    crowded: "Crowded services - do not lead with these",
    coverage: "What was read",
    menu: "Proposed menu",
    sides: "Side items",
    why: "Why this dish exists",
    evidence: "Evidence from the board",
    demand: "requests / median proposals",
    hours: "Hours (team prior)",
    band: "Rate band",
    drop: "Drop from menu",
    reason: "Why did you change the price? (required)",
    check1: "At least one dish stays on the menu",
    check2: "Every price you changed has a written reason",
    check3: "You read every gap above",
    check4: "Every side item is decided (kept or dropped)",
    publish: "Publish the menu",
    menuTitle: "The Qahwa menu",
    menuSub: "Every dish is a service. Every size is a scope. Prices published, no bidding.",
    copyMd: "Copy markdown",
    dlJson: "Download menu JSON",
    dlAudit: "Download run log",
    copied: "Copied ✓",
    audit: "Run log",
    rerun: "Start over",
    newRun: "Brew another board",
    ackGaps: "I read the gaps",
    sizeLegend: "Espresso = core deliverables only · Latte = + source files and two revision rounds · Turkish = + usage guide and 30 days of support",
    side: "Side item",
    onMenu: "On the menu",
  },
};

const SAMPLES = {
  mostaql: { file: "./board-mostaql-2026-12-16.txt" },
  design: { text: `تصميم هوية بصرية كاملة لمطعم جديد
منذ ساعتين · 3 عروض
محتاج لوجو وألوان وكروت ومحتاج الشغل مستعجل قبل الافتتاح الأسبوع الجاي. المراجعات غير محدودة لحد ما يعجب.

تصميم 20 بوست سوشيال ميديا لصفحة عيادة
منذ 4 ساعات · 18 عرض
محتاج 20 تصميم لسوشيال الميديا، وأنا مش عارف السعر كام، حد يقولي السعر.

مصمم لوجو لمشروع صغير
منذ يوم · عرض واحد
ميزانية قليلة، محتاج لوجو بسيط. ممكن أعمل عينة مجانية الأول؟

هوية بصرية لشركة عقارات + دليل استخدام
منذ يوم · عرضين
محتاج هوية بصرية كاملة ودليل استخدام، وشغل مستمر بعد كده كل شهر.

مونتاج فيديو تعريفي للشركة بالعربي والإنجليزي
منذ 3 أيام · عرض واحد
محتاج مونتاج فيديو تعريفي، نسخة عربي ونسخة إنجليزي. محتاج أشوف شغلك السابق.` },
  dev: { text: `مطلوب تطوير موقع شركة بـ Next.js
منذ ساعة · 41 عرض
محتاج موقع تعريفي 5 صفحات، التسليم خلال أسبوعين.

أتمتة إرسال الفواتير من جوجل شيت لواتساب
منذ 3 ساعات · عرضين
محتاج أتمتة بسيطة، وتقرير شهري باللي اتبعت.

تطوير بوت واتساب لخدمة العملاء
منذ 5 ساعات · عرض واحد
محتاج بوت يرد على العملاء، وشغل مستمر بعد كده للصيانة.

مراجعة كود مشروع موجود وإصلاح مشاكل الأداء
منذ يوم · عرض واحد
محتاج مراجعة سريعة للكود، مستعجل جدا.

مطلوب مطور لعمل لاندنج بيدج لحملة إعلانية
منذ يومين · 22 عرض
لاندنج بيدج بسيطة، ومحتاج أعرف السعر قبل ما أبدأ.` },
};

const state = {
  lang: localStorage.getItem("qahwa.lang") || "ar",
  board: localStorage.getItem("qahwa.board") || "",
  form: {
    region: localStorage.getItem("qahwa.region") || "mena",
    level: localStorage.getItem("qahwa.level") || "beginner",
  },
  mode: "rules",
  provider: "gemini",
  modelName: "",
  run: null,
  decisions: {
    prices: {},
    droppedDishes: {},
    reasons: {},
    sidePrices: {},
    droppedSides: {},
    ackGaps: false,
    note: "",
  },
  published: null,
};

let data = null;
const $ = (s) => document.querySelector(s);
const t = (k) => (T[state.lang] && T[state.lang][k]) || k;
const L = (obj, field) => obj[field + "_" + state.lang] || obj[field + "_en"] || obj[field] || "";
const money = (n) => "$" + Number(n || 0).toLocaleString("en-US");

function applyStatic() {
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
  $("#langBtn").textContent = state.lang === "ar" ? "EN" : "عربي";
  $("#brandSub").textContent = t("brandSub");
  $("#heroTitle").innerHTML = t("heroTitle");
  $("#heroLead").textContent = t("heroLead");
  $("#t-paste").textContent = t("paste");
  $("#t-pasteSub").textContent = t("pasteSub");
  $("#t-samples").textContent = t("samples");
  $("#t-formatHint").textContent = t("formatHint");
  $("#t-who").textContent = t("who");
  $("#t-whoSub").textContent = t("whoSub");
  $("#t-region").textContent = t("region");
  $("#t-level").textContent = t("level");
  $("#t-advanced").textContent = t("advanced");
  $("#t-mode").textContent = t("mode");
  $("#t-provider").textContent = t("provider");
  $("#t-key").textContent = t("key");
  $("#t-keyHint").textContent = t("keyHint");
  $("#t-modelName").textContent = t("modelName");
  $("#t-runNote").textContent = t("runNote");
  $("#t-timeline").textContent = t("timeline");
  $("#t-checkpoint").textContent = t("checkpoint");
  $("#t-checkpointSub").textContent = t("checkpointSub");
  $("#t-ownerNote").textContent = t("ownerNote");
  $("#t-ack").textContent = t("check3");
  $("#t-publishNote").textContent = t("publishNote");
  $("#footerNote").textContent = t("footerNote");
  $("#runBtn").textContent = t("run");
  $("#publishBtn").textContent = t("publish");

  const regionSel = $("#region");
  regionSel.innerHTML = REGIONS.map((r) => `<option value="${r.id}">${r[state.lang] || r.en}</option>`).join("");
  regionSel.value = state.form.region;
  const levelSel = $("#level");
  levelSel.innerHTML = LEVELS.map((l) => `<option value="${l.id}">${l[state.lang] || l.en}</option>`).join("");
  levelSel.value = state.form.level;
  const provSel = $("#provider");
  provSel.innerHTML = PROVIDERS.filter((p) => p.needsKey)
    .map((p) => `<option value="${p.id}">${state.lang === "ar" ? p.label_ar : p.label_en}</option>`)
    .join("");
  provSel.value = state.provider;
}

function bindEvents() {
  $("#langBtn").addEventListener("click", () => {
    state.lang = state.lang === "ar" ? "en" : "ar";
    localStorage.setItem("qahwa.lang", state.lang);
    applyStatic();
    if (state.run) {
      renderBrew(state.run);
      renderMenu(state.run);
      if (state.published) renderPublish();
    }
  });

  $("#resetBtn").addEventListener("click", () => {
    state.run = null;
    state.published = null;
    state.decisions = { prices: {}, droppedDishes: {}, reasons: {}, sidePrices: {}, droppedSides: {}, ackGaps: false, note: "" };
    $("#sec-brew").classList.add("hidden");
    $("#sec-menu").classList.add("hidden");
    $("#sec-publish").classList.add("hidden");
    $("#sec-intake").classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  $("#board").addEventListener("input", (e) => {
    state.board = e.target.value;
    localStorage.setItem("qahwa.board", state.board);
  });
  $("#region").addEventListener("change", (e) => {
    state.form.region = e.target.value;
    localStorage.setItem("qahwa.region", state.form.region);
  });
  $("#level").addEventListener("change", (e) => {
    state.form.level = e.target.value;
    localStorage.setItem("qahwa.level", state.form.level);
  });
  $("#mode").addEventListener("change", (e) => {
    state.mode = e.target.value;
    $("#modelBox").classList.toggle("hidden", state.mode !== "model");
  });
  $("#provider").addEventListener("change", (e) => {
    state.provider = e.target.value;
    const p = getProvider(state.provider);
    $("#modelName").placeholder = p.defaultModel || "";
  });
  $("#modelName").addEventListener("input", (e) => {
    state.modelName = e.target.value;
  });

  document.querySelectorAll("[data-sample]").forEach((b) =>
    b.addEventListener("click", async () => {
      const key = b.dataset.sample;
      const s = SAMPLES[key];
      let text = s.text;
      if (s.file) {
        try {
          text = await fetch(s.file).then((r) => r.text());
        } catch {
          text = "";
        }
      }
      state.board = text;
      $("#board").value = text;
      localStorage.setItem("qahwa.board", text);
    })
  );

  $("#runBtn").addEventListener("click", run);

  document.addEventListener("input", (e) => {
    const el = e.target;
    if (el.matches("input[data-price]")) {
      const { dish, size } = el.dataset;
      state.decisions.prices[dish + ":" + size] = Number(el.value) || 0;
      const reasonBox = document.querySelector(`[data-reason-wrap="${dish}"]`);
      if (reasonBox) reasonBox.classList.remove("hidden");
      renderChecklist();
    }
    if (el.matches("input[data-side-price]")) {
      state.decisions.sidePrices[el.dataset.sidePrice] = Number(el.value) || 0;
      renderChecklist();
    }
    if (el.matches("input[data-reason]")) {
      state.decisions.reasons[el.dataset.reason] = el.value;
      renderChecklist();
    }
    if (el.matches("input[data-drop-dish]")) {
      state.decisions.droppedDishes[el.dataset.dropDish] = el.checked;
      renderChecklist();
    }
    if (el.matches("input[data-drop-side]")) {
      state.decisions.droppedSides[el.dataset.dropSide] = el.checked;
      renderChecklist();
    }
    if (el.id === "ackGaps") {
      state.decisions.ackGaps = el.checked;
      renderChecklist();
    }
    if (el.id === "ownerNote") {
      state.decisions.note = el.value;
    }
  });

  $("#publishBtn").addEventListener("click", publish);
}

async function run() {
  const board = $("#board").value.trim();
  if (!board) {
    $("#board").focus();
    return;
  }
  state.board = board;
  $("#runBtn").disabled = true;
  $("#sec-brew").classList.remove("hidden");
  $("#sec-menu").classList.add("hidden");
  $("#sec-publish").classList.add("hidden");
  $("#timeline").innerHTML = "";
  $("#brewOut").innerHTML = "";
  $("#runChip").textContent = "";

  const mode = $("#mode").value;
  const provider = $("#provider").value;
  const apiKey = $("#apiKey").value;
  const model = $("#modelName").value;

  const onStep = (s) => {
    let li = document.querySelector(`#timeline li[data-step="${s.id}"]`);
    if (!li) {
      li = document.createElement("li");
      li.dataset.step = s.id;
      $("#timeline").appendChild(li);
    }
    li.className = s.status;
    li.innerHTML = `<span class="dot"></span><span class="t">${s.id}</span><span class="d">${s.status}${s.detail ? " · " + escapeHtml(s.detail) : ""}</span>`;
  };

  try {
    const res = await runAgent({
      board,
      form: state.form,
      mode,
      provider,
      apiKey,
      model,
      data,
      onStep,
    });
    state.run = res;
    $("#runChip").textContent = `${res.runId} · ${res.audit.ms} ms`;
    renderBrew(res);
    renderMenu(res);
    $("#sec-menu").classList.remove("hidden");
    $("#sec-menu").scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (e) {
    onStep({ id: "error", status: "failed", detail: e.message });
  } finally {
    $("#runBtn").disabled = false;
  }
}

function escapeHtml(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function renderBrew(res) {
  const out = [];
  out.push(`<div class="card"><h2>${t("coverage")}</h2><table class="kv"><tr><th>#</th><th>${state.lang === "ar" ? "المشروع" : "Listing"}</th><th>${state.lang === "ar" ? "عروض" : "Proposals"}</th><th>${state.lang === "ar" ? "خدمة" : "Service"}</th></tr>`);
  for (const c of res.brew.coverage) {
    out.push(
      `<tr><td class="num">${c.index + 1}</td><td>${escapeHtml(c.title)}</td><td class="num">${c.proposals == null ? "?" : c.proposals}</td><td class="small muted">${c.services.join(", ") || "—"}</td></tr>`
    );
  }
  out.push("</table></div>");

  out.push(`<div class="card"><h2>${t("gapSupply")}</h2>`);
  if (!res.brew.supplyGaps.length) out.push(`<p class="sub">—</p>`);
  for (const g of res.brew.supplyGaps) {
    out.push(`<div class="flag ${g.severity}">
      <div class="head"><strong>${escapeHtml(g[state.lang] || g.en)}</strong><span class="chip ${g.severity}">${t("demand")}: ${g.listings} / ${g.medianProposals}</span></div>
      <div class="advice">${escapeHtml(g["gap_" + state.lang] || g.gap_en)}</div>
      ${g.evidence.map((e) => `<span class="evidence">${escapeHtml(e)}</span>`).join("")}
    </div>`);
  }
  out.push("</div>");

  out.push(`<div class="card"><h2>${t("gapPattern")}</h2>`);
  if (!res.brew.patternGaps.length) out.push(`<p class="sub">—</p>`);
  for (const g of res.brew.patternGaps) {
    out.push(`<div class="flag ${g.severity}">
      <div class="head"><strong>${escapeHtml(g[state.lang] || g.en)}</strong><span class="chip ${g.severity}">${g.kind}${g.count ? " · " + g.count : ""}</span></div>
      <div class="advice">${escapeHtml(g["gap_" + state.lang] || g.gap_en)}</div>
      ${(g.evidence || []).map((e) => `<span class="evidence">${escapeHtml(e)}</span>`).join("")}
    </div>`);
  }
  out.push("</div>");

  if (res.brew.crowded.length) {
    out.push(`<div class="card"><h2>${t("crowded")}</h2>`);
    for (const g of res.brew.crowded) {
      out.push(`<div class="flag medium"><div class="head"><strong>${escapeHtml(g[state.lang] || g.en)}</strong><span class="chip medium">${g.listings} / ${g.medianProposals}</span></div>
        <div class="advice">${escapeHtml(g["gap_" + state.lang] || g.gap_en)}</div></div>`);
    }
    out.push("</div>");
  }

  $("#brewOut").innerHTML = out.join("");
}

function renderMenu(res) {
  const out = [];
  out.push(`<div class="card"><div class="spread"><h2>${t("menu")}</h2><span class="chip">${res.runId}</span></div>
    <p class="sub">${t("checkpointSub")}</p>
    <p class="small muted" style="margin:-6px 0 14px">${t("sizeLegend")}</p>`);
  out.push(`<div class="pkg-grid">`);
  for (const dish of res.menu.dishes) {
    const dropped = !!state.decisions.droppedDishes[dish.id];
    const edited = dish.sizes.some((s) => state.decisions.prices[dish.id + ":" + s.id] != null && state.decisions.prices[dish.id + ":" + s.id] !== s.agentPrice);
    out.push(`<div class="pkg ${dropped ? "" : "sel"}" style="${dropped ? "opacity:.45" : ""}">
      <div class="name">☕ ${escapeHtml(L(dish, "name"))}</div>
      <div class="tag">${escapeHtml(L(dish, "why"))}</div>
      <div class="small muted">${t("demand")}: ${dish.demand.listings} / ${dish.demand.medianProposals} · ${t("hours")}: ${Math.round(dish.hours.likely)}</div>
      ${dish.sizes
        .map(
          (s) => `<div class="row" style="justify-content:space-between;gap:8px;margin-top:6px">
            <span class="small"><strong>${escapeHtml(s[state.lang] || s.en)}</strong></span>
            <input type="number" data-price="1" data-dish="${dish.id}" data-size="${s.id}" value="${state.decisions.prices[dish.id + ":" + s.id] ?? s.agentPrice}" style="width:96px" />
          </div>`
        )
        .join("")}
      <div class="small muted" style="margin-top:6px">${escapeHtml(dish.band[state.lang] || dish.band.en)} · $${dish.rate.min}-${dish.rate.max}/h</div>
      ${dish.warnings.length ? `<div class="small" style="color:var(--amber)">⚠ ${escapeHtml(dish.warnings[0][state.lang] || dish.warnings[0].en)}</div>` : ""}
      <div class="edit ${edited ? "editing" : ""}" data-reason-wrap="${dish.id}">
        <label class="f">${t("reason")}</label>
        <input type="text" data-reason="${dish.id}" value="${escapeHtml(state.decisions.reasons[dish.id] || "")}" />
      </div>
      <label class="rev"><input type="checkbox" data-drop-dish="${dish.id}" ${dropped ? "checked" : ""}/> ${t("drop")}</label>
      <details><summary class="small muted">${t("evidence")}</summary>${(dish.evidence || []).map((e) => `<span class="evidence">${escapeHtml(e)}</span>`).join("")}</details>
    </div>`);
  }
  out.push(`</div></div>`);

  if (res.menu.sides.length) {
    out.push(`<div class="card"><h2>${t("sides")}</h2>`);
    for (const s of res.menu.sides) {
      const dropped = !!state.decisions.droppedSides[s.id];
      out.push(`<div class="flag ${dropped ? "" : "medium"}" style="${dropped ? "opacity:.45" : ""}">
        <div class="head"><strong>${escapeHtml(L(s, "name"))}</strong>
        <span class="row" style="gap:8px">
          <input type="number" data-side-price="${s.id}" value="${state.decisions.sidePrices[s.id] ?? s.price}" style="width:96px" />
          <label class="rev"><input type="checkbox" data-drop-side="${s.id}" ${dropped ? "checked" : ""}/> ${t("drop")}</label>
        </span></div>
        <div class="advice">${escapeHtml(L(s, "priceNote"))} · ${escapeHtml(L(s, "why"))}</div>
      </div>`);
    }
    out.push("</div>");
  }

  $("#menuOut").innerHTML = out.join("");
  renderChecklist();
}

function editedDishes() {
  if (!state.run) return [];
  return state.run.menu.dishes.filter((d) =>
    d.sizes.some((s) => state.decisions.prices[d.id + ":" + s.id] != null && state.decisions.prices[d.id + ":" + s.id] !== s.agentPrice)
  );
}

function renderChecklist() {
  if (!state.run) return;
  const kept = state.run.menu.dishes.filter((d) => !state.decisions.droppedDishes[d.id]);
  const edited = editedDishes();
  const missingReason = edited.filter((d) => !(state.decisions.reasons[d.id] || "").trim());
  // Three gates. The acknowledgement is a checkbox in the page, not a list row,
  // but it still has to gate publishing: that is the whole point of the checkpoint.
  const gates = [
    { ok: kept.length > 0, label: t("check1"), row: true },
    { ok: missingReason.length === 0, label: t("check2") + (edited.length ? ` (${edited.length})` : ""), row: true },
    { ok: !!state.decisions.ackGaps, label: t("check3"), row: false },
  ];
  $("#checklist").innerHTML = gates
    .filter((g) => g.row)
    .map((g) => `<li class="${g.ok ? "ok" : "no"}"><span class="ic">${g.ok ? "✓" : "○"}</span>${escapeHtml(g.label)}</li>`)
    .join("");
  const ackEl = $("#ackGaps");
  if (ackEl) ackEl.checked = !!state.decisions.ackGaps;
  $("#publishBtn").disabled = !gates.every((g) => g.ok);
}

function publish() {
  const res = state.run;
  const decisions = { ...state.decisions, reason: state.decisions.note };
  const generatedAt = new Date().toISOString().slice(0, 10);
  const md = renderMenuMarkdown({ menu: res.menu, form: state.form, lang: state.lang, decisions, runId: res.runId, generatedAt });

  const menuJson = {
    generatedAt,
    runId: res.runId,
    region: state.form.region,
    level: state.form.level,
    benchmarkVersion: res.audit.benchmarkVersion,
    dishes: res.menu.dishes
      .filter((d) => !decisions.droppedDishes[d.id])
      .map((d) => ({
        id: d.id,
        service: L(d, "name"),
        gap: L(d, "why"),
        evidence: d.evidence,
        sizes: d.sizes.map((s) => ({
          id: s.id,
          name: L(s, ""),
          scope: L(s, "note"),
          priceUsd: decisions.prices[d.id + ":" + s.id] ?? s.agentPrice,
          agentPrice: s.agentPrice,
        })),
        bonus: L(d, "bonus"),
        approvedBy: "human",
        reason: decisions.reasons[d.id] || "",
      })),
    sides: res.menu.sides
      .filter((s) => !decisions.droppedSides[s.id])
      .map((s) => ({ id: s.id, name: L(s, "name"), priceUsd: decisions.sidePrices[s.id] ?? s.price })),
    audit: res.audit,
  };

  const out = [];
  out.push(`<div class="card"><div class="spread"><h2>${t("menuTitle")}</h2><span class="chip done">✓ ${t("publish")}</span></div>
    <p class="sub">${t("menuSub")}</p>
    <div class="menucard" style="background:#fffdf8;border:1px dashed var(--coffee);border-radius:16px;padding:22px">
      <div style="text-align:center;font-weight:700;font-size:22px;letter-spacing:-.5px">☕ ${t("menuTitle")}</div>
      <div style="text-align:center;color:var(--muted);font-size:13px;margin-bottom:16px">${generatedAt} · ${res.runId}</div>`);
  for (const d of menuJson.dishes) {
    out.push(`<div style="margin:14px 0">
      <div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline"><strong style="font-size:16px">${escapeHtml(d.service)}</strong><span class="small muted">${escapeHtml(d.bonus)}</span></div>
      ${d.sizes.map((s) => `<div style="display:flex;justify-content:space-between;gap:10px;font-size:14px;border-bottom:1px dotted var(--line);padding:4px 0"><span>${escapeHtml(s.name)} — <span class="muted">${escapeHtml(s.scope)}</span></span><strong>${money(s.priceUsd)}</strong></div>`).join("")}
      ${d.reason ? `<div class="small muted" style="margin-top:4px">✎ ${escapeHtml(d.reason)}</div>` : ""}
    </div>`);
  }
  if (menuJson.sides.length) {
    out.push(`<div style="margin-top:16px"><strong>${t("sides")}</strong>${menuJson.sides.map((s) => `<div style="display:flex;justify-content:space-between;gap:10px;font-size:14px;border-bottom:1px dotted var(--line);padding:4px 0"><span>${escapeHtml(s.name)}</span><strong>${money(s.priceUsd)}</strong></div>`).join("")}</div>`);
  }
  out.push(`</div></div>`);

  out.push(`<div class="card"><div class="spread"><h2>${t("audit")}</h2><span class="chip">${res.audit.mode} · ${res.audit.ms} ms</span></div>
    <table class="kv">
      <tr><th>run</th><td>${res.runId}</td></tr>
      <tr><th>listings</th><td>${res.audit.listings} (${res.audit.mappedListings} mapped)</td></tr>
      <tr><th>gaps</th><td>${res.audit.supplyGaps} supply · ${res.audit.patternGaps} pattern · ${res.audit.crowded} crowded</td></tr>
      <tr><th>model</th><td>${res.audit.model || "none"} ${res.audit.rejectedModelGaps ? `· ${res.audit.rejectedModelGaps} gap(s) rejected (evidence not in board)` : ""}</td></tr>
      <tr><th>benchmarks</th><td>v${res.audit.benchmarkVersion} · ${res.audit.region} / ${res.audit.level}</td></tr>
      <tr><th>human edits</th><td>${editedDishes().length} dish price(s) changed · ${Object.values(decisions.droppedDishes).filter(Boolean).length} dropped</td></tr>
    </table>
    <div class="row" style="margin-top:14px">
      <button class="btn ghost small" id="copyMd">${t("copyMd")}</button>
      <button class="btn ghost small" id="dlJson">${t("dlJson")}</button>
      <button class="btn ghost small" id="dlAudit">${t("dlAudit")}</button>
    </div>
    <pre class="out" id="mdOut">${escapeHtml(md)}</pre>
  </div>`);

  state.published = menuJson;
  $("#publishOut").innerHTML = out.join("");
  $("#sec-publish").classList.remove("hidden");
  $("#sec-publish").scrollIntoView({ behavior: "smooth", block: "start" });

  $("#copyMd").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(md);
      $("#copyMd").textContent = t("copied");
    } catch {}
  });
  const dl = (name, text, type) => {
    const blob = new Blob([text], { type });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  $("#dlJson").addEventListener("click", () => dl("qahwa-menu.json", JSON.stringify(menuJson, null, 2), "application/json"));
  $("#dlAudit").addEventListener("click", () => dl("qahwa-audit.json", JSON.stringify({ audit: res.audit, decisions }, null, 2), "application/json"));
}

(async function init() {
  data = await loadData();
  applyStatic();
  bindEvents();
  $("#board").value = state.board;
  const p = getProvider(state.provider);
  $("#modelName").placeholder = p.defaultModel || "";
})();
