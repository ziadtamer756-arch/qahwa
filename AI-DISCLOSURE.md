# AI Disclosure Statement — Qahwa

Required by the HETIC AI Agents for Founders Challenge (Equal Access AI Policy).
This statement covers **runtime models**, **AI-assisted building**, and **secrets**.

## 1. Runtime models

| Provider | Model | Plan | Role in the agent | Calls per run | Est. tokens per run |
| --- | --- | --- | --- | --- | --- |
| *(none)* | — | — | **Default mode.** The rule engine parses the board, brews the gaps and builds the menu. | 0 | 0 |
| Google AI Studio | `gemini-2.5-flash` (configurable in the UI) | **Free tier** | Optional. Reads the pasted board and proposes up to 3 extra gaps the rules miss. | 1 (max 2 if the first call errors) | ≈1.5k in / ≈0.4k out |
| Groq | `llama-3.3-70b-versatile` (open weights, configurable) | **Free tier** | Same optional role, as an alternative provider. | 1 | ≈1.5k in / ≈0.4k out |

No paid credits, no paid API plan and no premium subscription is used at runtime, and none is required to run the project. There is no server, no queue and no background job: every run happens in the user's browser, and the rule engine produces the whole output on its own.

**Model output is not trusted.** A gap returned by the model is kept only if its `evidence` string is found in the pasted board (substring check on normalised text). Gaps that fail the check are dropped and counted in the run log (`rejectedModelGaps`). This is how the project avoids model-invented findings, which in a pricing tool would be the most expensive kind of error.

## 2. AI-assisted building

Declared honestly: the code, the copy and these documents were drafted with an AI coding assistant (Claude, through the Instinct agent platform) and then reviewed and directed by the team. The domain choices (what a gap is, which benchmark sources count, what the human must approve) were made by the team, not generated. Pre-existing open-source components: none — the project has no dependencies beyond the browser and Node's standard library for the evaluation harness.

## 3. No secrets

- No API key is in this repository, in the video, or in any workflow export.
- A key, if the user chooses model mode, is typed into the page and held in that tab's memory for the session. It is never written to `localStorage`, never logged, and never sent anywhere except the provider endpoint the user selected.
- The app reads two local JSON data files and nothing else. No analytics, no telemetry, no third-party scripts.

## 4. What the agent does not do

- It does not fetch or scrape any freelance website. The user pastes the board. This is a deliberate limit: scraping would break most sites' terms, and it would make the demo unreproducible for a judge.
- It does not send anything to a client, publish anything, or move money. Publishing is a local export the human triggers after the checkpoint.
- It does not decide a price. It proposes a band and stops.
