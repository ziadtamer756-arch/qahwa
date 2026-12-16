// Text helpers. normalize() keeps a 1:1 character mapping with the raw brief
// so every regex index can be mapped back to an exact evidence snippet.
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

export function normalize(raw) {
  let out = String(raw == null ? "" : raw);
  // Arabic-Indic and Persian digits -> ASCII (1:1)
  out = out.replace(/[٠-٩]/g, (c) => String(AR_DIGITS.indexOf(c)));
  out = out.replace(/[۰-۹]/g, (c) => String(FA_DIGITS.indexOf(c)));
  // tatweel -> space (1:1, keeps offsets stable)
  out = out.replace(/\u0640/g, " ");
  // Arabic presentation forms of alef/yeh/teh marbuta are handled by keeping
  // both spellings in the keyword lists instead of rewriting the text.
  return out;
}

export function lower(s) {
  return String(s == null ? "" : s).toLowerCase();
}

export function snippet(raw, index, length) {
  const pad = 24;
  const start = Math.max(0, index - pad);
  const end = Math.min(raw.length, index + length + pad);
  return (start > 0 ? "…" : "") + raw.slice(start, end).replace(/\s+/g, " ").trim() + (end < raw.length ? "…" : "");
}

export function escapeRe(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const ASCII_KW = /^[a-z0-9 .+#&/-]+$/i;

// Short Latin keywords ("ui", "seo") must match whole words, or "ui" would
// fire inside "guidelines". Arabic keywords match as substrings.
export function indexOfKeyword(hay, kw) {
  const needle = lower(kw);
  if (!ASCII_KW.test(needle) || needle.length > 4) return hay.indexOf(needle);
  const re = new RegExp("(^|[^a-z0-9])" + needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "($|[^a-z0-9])", "i");
  const m = re.exec(hay);
  if (!m) return -1;
  return m.index + m[1].length;
}

export function hasKeyword(hay, kw) {
  return indexOfKeyword(lower(hay), kw) >= 0;
}

// Find the first keyword hit (longest keyword first so "هوية بصرية" beats "هوية").
export function firstKeywordHit(normText, keywords) {
  const sorted = [...keywords].sort((a, b) => b.length - a.length);
  const hay = lower(normText);
  for (const kw of sorted) {
    const idx = indexOfKeyword(hay, kw);
    if (idx >= 0) return { keyword: kw, index: idx, length: kw.length };
  }
  return null;
}

export function allKeywordHits(normText, keywords) {
  const hay = lower(normText);
  const hits = [];
  for (const kw of keywords) {
    const needle = lower(kw);
    let from = 0;
    for (;;) {
      const idx = hay.indexOf(needle, from);
      if (idx < 0) break;
      hits.push({ keyword: kw, index: idx, length: kw.length });
      from = idx + needle.length;
    }
  }
  return hits.sort((a, b) => a.index - b.index);
}

export function roundNice(n) {
  if (!isFinite(n) || n <= 0) return 0;
  if (n < 50) return Math.round(n / 5) * 5;
  if (n < 200) return Math.round(n / 10) * 10;
  if (n < 1000) return Math.round(n / 25) * 25;
  return Math.round(n / 50) * 50;
}
