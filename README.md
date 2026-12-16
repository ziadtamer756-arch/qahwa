# ☕ Qahwa — the gap brewer

**A working AI agent that turns a board of freelance listings into a priced coffee menu, and stops before it prices anything final.**

Built for the [HETIC AI Agents for Founders Challenge 2026](https://ai-agents-founders-hetic-26.devpost.com/) by Ziad Tamer Sultan, Ahmed Abdel Aal Youssef Gamal and Osama Ramadan.

> The idea comes from **«على القهوة للعمل الحر»** — a freelancing programme built like a coffee menu: every service is a drink, every drink has a size, and the price is on the wall instead of hidden behind a bidding war.

---

## The problem it solves

A solo founder or first-time freelancer loses an hour a week on the same loop: reading job boards, guessing which services are worth offering, and pricing from a feeling. The information needed to answer all three is sitting in the listings they already read — but nobody counts it.

Qahwa counts it.

1. **Paste a board** of 5-15 listings copied from any freelance site.
2. **The agent brews the gaps**: which services are requested with very few proposals (opportunity), which are flooded (avoid), and which needs repeat across listings and never get priced (rush delivery, unlimited revisions, retainers, paid samples, price transparency).
3. **It builds a menu**: each gap becomes a dish with three sizes (espresso / latte / turkish), priced from estimated hours × a sourced rate band. Every price shows its band, its source and its confidence.
4. **It stops.** A human checkpoint blocks publishing until every price has been read, every change has a written reason, and the gaps have been acknowledged.

No scraping. No server. No paid model. No API key needed.

---

## Quick start

```bash
git clone <this repo>
cd qahwa
python3 -m http.server 8080      # any static server works
# open http://localhost:8080
```

Click a sample board → **Brew the gaps** → change a price, write why → **Publish the menu**.

Run the evaluation harness (Node 18+):

```bash
node eval-run.mjs     # prints per-board precision/recall and writes eval-results.json
```

Nothing to install. The app is plain ES modules and two JSON data files.

---

## How it works

```
pasted board
   │
   ├─ listings.js ....... parse listings: title, proposal count, services, budget, age
   ├─ brew.js ........... supply gaps (demand vs median proposals) + pattern gaps (repeated needs)
   │        └─ optional: one free-tier model call, every returned gap evidence-checked against the board
   ├─ menu.js ........... gaps → dishes → 3 sizes → prices
   │        └─ price.js ... hours (team prior) × rate band (sourced) → band + assumptions + warnings
   ├─ HUMAN CHECKPOINT ...... edit prices, require a reason, acknowledge gaps, drop dishes
   └─ menu.js ........... publish: menu page, markdown, menu JSON, run log
```

Full diagram: [`architecture.svg`](architecture.svg)

### Two run modes

| Mode | Model calls | Needs a key | What it does |
| --- | --- | --- | --- |
| `rules` (default) | 0 | no | Full pipeline, deterministic, 11 ms median |
| `model` | 1 | yes (free tier) | Rules plus up to 3 extra gaps from Gemini or Llama |

In model mode the rules still run, and any model gap whose quote is not found in the pasted board is dropped and counted. A model cannot invent a finding here.

---

## What is measured

`node eval-run.mjs` on 11 labelled boards (3 public-data boards, 8 synthetic):

| Metric | Result |
| --- | --- |
| Supply gap precision / recall | **0.92 / 0.92** |
| Pattern gap precision / recall | **0.91 / 0.97** |
| Crowded-service precision / recall | **0.92 / 0.92** |
| Listings mapped to a service | **89.4%** |
| Price sanity (positive, strictly increasing sizes) | **11/11 boards** |
| Agent runtime | **11 ms** total, median < 1 ms |

This is an in-house harness, not an independent benchmark: the labels were written by the team. It exists so every change can be checked against the previous score, and so the misses stay visible.

---

## Repo map

The repo is deliberately flat: no bundler, no build step, nothing to install. Open `index.html` and it runs.

```
index.html, app.css, app.js     the app (Arabic-first, English toggle, RTL)
text.js                         normalisation, keyword matching, rounding
listings.js                     board parsing
brew.js                         gap rules + supply/crowded analysis
menu.js                         dishes, sides, menu markdown
price.js                        hours x rate band, assumptions, warnings
providers.js                    Gemini / Groq free-tier clients
extract.model.js                the one model prompt
pipeline.js                     the run, with a full audit record
data.js                         loads the two JSON data files (browser + Node)
services.json                   18-service taxonomy + hours priors (team estimates)
benchmarks.json                 rate bands and project anchors, with sources and dates
board-*.txt                     sample boards
eval-run.mjs, eval-boards.json  11 labelled boards + harness
eval-results.json               the last evaluation run
AI-DISCLOSURE.md, TIME-SAVED.md, HUMAN-JUDGMENT.md, RESPONSIBLE-AI.md, architecture.svg
```

## Data and honesty

- **Rate bands** come from published sources, cited per band in `benchmarks.json` with a retrieval date and a confidence level. The Arabic-market bands are derived from **posted client budgets** (a floor), not from recorded freelancer rates, and are marked `low` confidence. The app prints that next to the price.
- **Hours** are the team's priors. They are labelled as such, and they are editable.
- **Sample boards** are public listing titles (Mostaql, 2026-12-16) with client names and personal details removed, plus synthetic boards. No third-party personal data.
- **The agent does not scrape.** You paste; it reads. That keeps the demo reproducible and keeps us out of other sites' terms.

---

## License

MIT. The team retains ownership of the project; this license covers the code.
