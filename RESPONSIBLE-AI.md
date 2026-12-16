# Responsible AI — Qahwa

## Data used

- **Input:** text the user pastes from a freelance site. The bundled sample boards are public listing titles from Mostaql (observed 2026-12-16) with client names and personal details removed, plus synthetic boards written by the team. No third-party personal data is included.
- **No accounts, no cookies, no analytics, no telemetry.** The app has no backend. Everything runs in the tab.
- **Storage:** the pasted board and the UI language are kept in the browser's `localStorage` so a refresh does not lose work. Clearing site data removes them. A model API key is deliberately **not** stored there.

## Privacy

- With the default rule engine, the board never leaves the device.
- If the user turns on model mode, the board text is sent to the provider they chose (Google AI Studio or Groq) under that provider's free tier and terms. The UI says so on the key field, and the run log records which provider and model ran.
- Because a pasted board can contain a client's name or phone number, the app never displays raw listings beyond the local screen, and exports contain only the derived menu, the evidence quotes the user approved, and the run log.

## Known limitations

1. **Arabic coverage is rule-based.** Egyptian colloquialisms are handled with keyword patterns. A board written in a dialect we did not anticipate will map fewer listings (89.4% mapping on our own boards, not on the open world).
2. **Proposal counts are the only competition signal.** They come from what the user pasted, so the quality of the menu is bounded by the quality of the board.
3. **Hours are team priors, not measurements.** They are visible, editable, and labelled "team estimate" everywhere they appear.
4. **Benchmarks are anchors, not truth.** The Arabic-market bands are derived from posted client budgets (a floor), not from recorded freelancer rates, and are marked `confidence: low`. The app says this next to the price.
5. **The taxonomy is closed.** 18 services. Anything outside it is reported as unmapped rather than guessed.

## Bias

- Marketplace and rate data systematically under-count the Arabic market and over-count US/EU rates. Qahwa separates the bands by region for that reason, and shows the band's source and confidence instead of a single confident number.
- A published menu can anchor a beginner low. The mitigation is structural: the crowd check pushes against underpricing crowded services, and the below-anchor warning fires when an estimate lands under half the observed floor.
- The tool assumes the user can write in Arabic or English and has a browser. It is a founder tool, not a substitute for a community.

## Failure cases and how the system handles them

| Failure | Handling |
| --- | --- |
| Model returns malformed JSON | One repair attempt, then the rule engine's output is used; the fallback is recorded in the run log |
| Model invents a gap | Rejected: the evidence quote must exist in the board; rejections are counted |
| Model API down / rate-limited / bad key | Visible error, rules continue, run completes |
| Board pasted with no blank lines | Falls back to splitting on the proposal-count header marker |
| Listing with no recognisable service | Counted as unmapped and shown in the "what was read" table, never silently dropped |
| Empty or single-line board | Produces zero dishes and says so, instead of inventing a menu |
| Price input left empty or zero | Treated as 0 and flagged by the checklist before publishing |

## What this is not

It is not financial advice, a pricing guarantee, or a replacement for knowing your own market. It is a structured first draft with the receipts attached.
