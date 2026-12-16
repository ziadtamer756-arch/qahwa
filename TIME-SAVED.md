# Time-Saved Report — Qahwa

The task measured: **turning a board of freelance listings into a priced menu with evidence.**

One concrete step, not the whole business. Before Qahwa, a solo founder does this by hand: reads the listings, counts proposals, groups them by service, spots what keeps repeating, decides what to sell, prices it, and formats it.

## Before (manual, estimated from a step breakdown)

| Step | Minutes |
| --- | --- |
| Read 10-15 listings and note proposal counts | 12 |
| Group by service and compute demand vs competition | 15 |
| Spot the repeating unmet needs and write them down | 10 |
| Decide 4-6 items and price each one (with a rate you trust) | 20 |
| Format it as something you can publish | 10 |
| **Total** | **≈67 min** |

This is an estimate, broken down step by step so it can be argued with. It is not a stopwatch measurement of a named person, and we say so rather than dressing it up as one.

## After (measured)

| Step | Time |
| --- | --- |
| Paste the board and run the agent (rule engine, no model) | **11 ms** median over the 11 evaluation boards (max 4 ms in-browser compute; ≈1-2 s including rendering) |
| Read the gaps and their evidence quotes, change what you disagree with | ≈6-8 min |
| Approve and export | < 1 min |
| **Total** | **≈8 min** |

**Saving: roughly 55-60 minutes per board, about 85%.** On a founder who re-scans the market weekly, that is 3.5-4 hours a month returned, and — more important than the minutes — the menu is now built from counted evidence instead of a feeling.

## What is measured vs estimated

- **Measured:** agent runtime (11 ms median across 11 labelled boards, `eval/results.json`), gap precision/recall, listing-to-service mapping rate (89.4%), price sanity (11/11 boards produce strictly increasing, positive prices).
- **Estimated:** the manual baseline, from the breakdown above, and the human review time (6-8 min), from the checkpoint design: 6 dishes × 3 prices + 7 gap cards to read.
- **Not yet measured:** a timed side-by-side with a real founder on their own board. That is the first thing we would run with a judge watching, and the app produces the run log needed to time it (`audit.ms`, edits, reasons).

## Where the time actually goes back

Not into "the AI writes the menu". Into the two things a founder skips when they are busy: **counting the competition before choosing what to sell**, and **pricing from a source instead of a mood**. Both are now 11 ms of compute and a few minutes of judgement.
