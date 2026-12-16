// One model call per run, used only to add gaps the rule engine missed.
// Every gap it returns must quote the board: an evidence string that is not
// found in the pasted text is rejected, so the model cannot invent a gap.
export function buildGapPrompt(board, taxonomy, knownGapIds) {
  const services = taxonomy.services.map((s) => `${s.id} (${s.en} / ${s.ar})`).join("\n");
  const system = [
    "You read a board of freelance job listings and name unmet needs that repeat across listings.",
    "You output JSON only.",
    "Every gap must quote the board exactly in its evidence field. If you cannot quote it, do not report it.",
    "You never price anything and you never invent a listing.",
  ].join(" ");

  const user = `SERVICES (optional serviceId, use only these ids):
${services}

ALREADY DETECTED (do not repeat these): ${knownGapIds.join(", ") || "none"}

Return JSON:
{"gaps":[{"title_en":"<short>","title_ar":"<short>","gap_en":"<what need is unmet, one sentence>","gap_ar":"<same in Arabic>","serviceId":"<id or null>","evidence":"<exact substring copied from the board>","severity":"high"|"medium"|"low"}]}

Rules:
- Maximum 3 gaps. Quality over quantity.
- A gap is a need that appears in at least one listing and that no marketplace productises as a priced item.
- evidence must be an exact substring of the board, 10-160 characters, copied character for character.

BOARD:
"""
${board}
"""`;
  return { system, user };
}
