// Parses a pasted board of freelance listings into structured rows.
// The input is text the user copies from any freelance site; we never fetch
// third-party sites ourselves (no scraping, no ToS or IP problems).
import { normalize, lower, hasKeyword } from "./text.js";

const PROPOSALS_AR = [
  { re: /عرض\s*واحد/, kind: "one" },
  { re: /عرضين|عرضان/, kind: "two" },
  { re: /(\d{1,3})\s*(?:عروض|عرض)/, kind: "n" },
  { re: /(\d{1,3})\s*proposals?/i, kind: "n" },
];
const AGE_RE = /منذ\s*(\d{1,3})\s*(دقيقة|دقائق|ساعة|ساعات|يوم|أيام|ايام)/;
const BUDGET_RE = /(?:\$|usd|دولار)\s*(\d{2,6})|(\d{2,6})\s*(?:\$|دولار|usd)/i;

export function splitListings(text) {
  const raw = String(text || "").trim();
  if (!raw) return [];
  let blocks = raw.split(/\n\s*\n+/).map((b) => b.trim()).filter(Boolean);
  if (blocks.length === 1) {
    // A single wall of text: split on the "N proposals" header marker that most
    // boards put at the end of each listing header. Only when it repeats, so a
    // single pasted listing is never cut in two.
    const marker = /(?:^|\n)[^\n]{0,120}?(?:\d+\s*(?:عرض|عروض)|عرض واحد|عرضين|\d+\s*proposals?)/gm;
    const count = (raw.match(marker) || []).length;
    if (count >= 2) {
      const marked = raw.split(marker).map((b) => b.trim()).filter(Boolean);
      if (marked.length > 1) blocks = marked;
    }
  }
  return blocks;
}

export function parseListings(text, taxonomy) {
  const blocks = splitListings(text);
  return blocks.map((block, i) => {
    const norm = normalize(block);
    const hay = lower(norm);
    const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
    const title = (lines[0] || "").slice(0, 120);

    let proposals = null;
    for (const p of PROPOSALS_AR) {
      const m = p.re.exec(norm);
      if (!m) continue;
      proposals = p.kind === "n" ? parseInt(m[1], 10) : p.kind === "one" ? 1 : 2;
      break;
    }

    let ageDays = null;
    const age = AGE_RE.exec(norm);
    if (age) {
      const n = parseInt(age[1], 10);
      const unit = age[2];
      ageDays = /دقيق/.test(unit) ? 0 : /ساع/.test(unit) ? 0 : n;
    }

    let budget = null;
    const b = BUDGET_RE.exec(norm);
    if (b) budget = parseInt(b[1] || b[2], 10);

    const services = [];
    for (const svc of taxonomy.services) {
      for (const kw of svc.keywords) {
        if (hasKeyword(hay, kw)) {
          services.push(svc.id);
          break;
        }
      }
    }

    return { index: i, title, proposals, ageDays, budget, services, text: block };
  });
}

export function boardStats(listings) {
  const byService = new Map();
  for (const l of listings) {
    for (const s of l.services) {
      const row = byService.get(s) || { serviceId: s, listings: 0, proposals: [], budgets: [] };
      row.listings += 1;
      if (l.proposals != null) row.proposals.push(l.proposals);
      if (l.budget != null) row.budgets.push(l.budget);
      byService.set(s, row);
    }
  }
  const rows = [...byService.values()].map((r) => {
    const sorted = [...r.proposals].sort((a, b) => a - b);
    const median = sorted.length ? sorted[Math.floor(sorted.length / 2)] : null;
    return {
      serviceId: r.serviceId,
      listings: r.listings,
      medianProposals: median,
      minProposals: sorted.length ? sorted[0] : null,
      maxProposals: sorted.length ? sorted[sorted.length - 1] : null,
      budgets: r.budgets,
    };
  });
  rows.sort((a, b) => (a.medianProposals ?? 99) - (b.medianProposals ?? 99) || b.listings - a.listings);
  return rows;
}
