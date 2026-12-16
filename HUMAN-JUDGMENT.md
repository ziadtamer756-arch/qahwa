# Human Judgment by Design — Qahwa

The competition's rule is that every agent must include at least one human checkpoint, and that the agent should strengthen the user's thinking instead of replacing it. Qahwa is built around that rule, not decorated with it.

## What the agent decides

- Which listings mention which service.
- How many proposals the competition has, per service, from the board itself.
- Which needs repeat across listings, and the exact quote that shows it.
- A price **band** per dish, from estimated hours times a sourced rate band.
- Which services are crowded and should not lead the menu.

## What the human decides

- **Every published price.** All three sizes of every dish are editable, and the export uses the human's number, not the agent's. The run log records both.
- **Why a price changed.** Any edited price unlocks a required reason field. The publish button stays disabled until it is filled. The reason ships inside the menu and the JSON.
- **What is on the menu at all.** Any dish can be dropped; the agent never removes a dish on its own.
- **Which side items exist.** Rush upgrade, extra revision round, paid sample, English version, monthly retainer: each is kept or dropped by hand.
- **Whether the gaps were actually read.** A checkbox gates publishing. It is not decoration: the checklist item turns green only when it is ticked.

## Why this is the right seam

The agent is good at the part a tired founder skips: counting, quoting, comparing. It is bad at the part that carries the risk: what your time is worth to this specific client, and whether this market is one you want to be in. A price is a commitment. The agent has no stake in it, and no standing to make it.

The design also makes disagreement cheap and visible. Every number arrives with three things attached: the hours it assumes, the rate band it used, and that band's source and date. If you think the number is wrong, you can point at which of the three you disagree with. That is the difference between an agent that strengthens judgement and one that asks to be trusted.

## What the agent refuses to do

- It will not price a dish and mark it final.
- It will not publish, send or post anything itself.
- It will not report a gap it cannot quote from the board, including when a language model suggests one: model gaps whose evidence is not found in the pasted text are dropped and counted.
- It will not hide a crowded market to make the menu look better. Crowded services are shown in their own section with the proposal counts that justify the warning.
