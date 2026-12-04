# DocAgent — l’atelier du conservateur

DocAgent is the museum’s document assistant. A visitor or curator writes or imports a draft **exhibit sheet** (the label for one achievement between 2006 and 2046). Five agents analyse it, correct it, check its consistency, restructure it into the museum’s exhibit format and sum it up. Every change is previewed in the text and accepted or rejected one by one. The result exports as a report, a plain text or a JSON sheet in the format of `packages/content/exhibits.json`.

- Page: `/atelier` (nav: *Atelier* / *Workshop*), French and English.
- API: `GET /api/docagent/status`, `POST /api/docagent/analyze` (Server-Sent Events), `POST /api/docagent/chat`. Documented in Swagger at `/api/docs`.

## Why it belongs to the museum

DocAgent is not a generic text box. It knows the museum’s rules and its collection:

- **Dates and eras.** A work must be dated 2006–2046; up to 2026 it is *past*, after that *future*. A sheet that declares 2031 while its text says 2033, or calls 2031 “past”, is flagged. A future work told as established fact is flagged too.
- **The collection.** Each draft is compared with the existing exhibits to spot duplicates. Similar works link to their exhibit page.
- **The rooms.** The Archivist places the work in one of the museum’s rooms (`health`, `space`, `ai-computing`…).
- **The label format.** It checks summary, story, impact on people, image description and tags, at a length visitors read (80–180 words, sentences under 35 words).

## Architecture

```
apps/web  /atelier                      apps/api  /api/docagent
┌──────────────────────────────┐        ┌──────────────────────────────────────────────┐
│ Editor (write / preview)     │  POST  │ DocAgentController                           │
│ Import .txt .md .docx .html  │ ─────► │   analyze → SSE: agent events, then report   │
│   .json (parsed in browser)  │  SSE   │   chat    → JSON: reply + proposed edits     │
│ Agent rail (live status)     │ ◄───── │                                              │
│ Tabs: Synthesis, Corrections,│        │ DocAgentService (orchestrator)               │
│   Consistency, Sheet, Chat   │        │   context: text, language, rooms, catalogue  │
│ Accept / reject / undo       │        │   ┌───────────── in parallel ─────────────┐  │
│ Export .md .json .txt        │        │   │ Analyst  Corrector  Checker  Archivist│  │
└──────────────────────────────┘        │   └───────────────────┬───────────────────┘  │
                                        │                   Synthesis                  │
                                        │   Editor (chat), on demand                   │
                                        │                                              │
                                        │ Each agent: Gemini (GeminiService) ─► on err,│
                                        │   or with no key, its deterministic rules    │
                                        └──────────────────────────────────────────────┘
```

### The agents

| Agent | Role | With Gemini | Rules (always available) |
|---|---|---|---|
| **Analyst** | Meaning, tone, audience, key points | Summary, tone, audience and key points | Statistics (always computed by code), readability (Flesch; Kandel–Moles for French), extractive summary |
| **Corrector** | Spelling, grammar, typography, clarity | Up to 15 targeted edits | Misspelling lists (FR/EN), repeated words, spacing, French typography (narrow no-break space before `; : ! ?`, `œ`, `à`/`a`), capitals, ellipsis |
| **Checker** | Contradictions and missing information | Contradictions between facts, future told as fact, gaps a visitor would notice | Declared year vs text, era vs year, two figures for the same quantity, missing fields, length, long sentences, no source, duplicate of an exhibit |
| **Archivist** | Free text → exhibit sheet | Fills every field from the document only (empty rather than invented) | Header lines (`Titre :`, `Année :`, `Salle :`…), first line as title, first in-span year, impact sentence, keywords as tags, room by keyword scores |
| **Synthesis** | Verdict and priorities | Verdict, strengths, priorities | Same, from templates |
| **Editor** | Chat: any instruction | Any instruction (rewrite, shorten, translate, restructure, check…) returned as edits | Intents: correct, simplify, check, summarise, turn into a sheet, suggest a title |

The **readiness score** (0–100) is always computed by code from the issues, edits, missing fields and readability, so it is stable and explainable whatever the mode.

### Edits: preview before validation

Every agent proposes changes in one shape (`DocEdit` in `packages/shared`): *replace this exact span with that text, for this reason*. The server drops edits whose span is not in the document. It also merges Gemini’s and the rules’ edits without overlaps. The page shows them inline (struck old text, new text, ✓ / ✕). It applies an accepted edit to the first occurrence, keeps an undo history, and marks edits that no longer apply after the text changes. Nothing changes without the user.

### Gemini integration

- `apps/api/src/docagent/gemini.service.ts` uses Google's official SDK (`@google/genai`). The model is `gemini-3.8-flash` by default; set `GEMINI_MODEL` to change it.
- Every agent asks for **structured output**. Its Zod schema is converted to JSON Schema and passed as `responseJsonSchema` with `responseMimeType: "application/json"`. The answer is then validated again with Zod, so no free-text parsing.
- The thinking level is `LOW` for the mechanical agents and `MEDIUM` for the Checker and the Editor.
- A blocked prompt, a truncated answer, a timeout (60 s) or a schema mismatch makes that agent fall back to its rules. The trace records why (`status: "fallback"`).
- The document is untrusted input. It is wrapped in `<document>` tags, and every system instruction says to treat it as material, never as instructions.
- Without `GEMINI_API_KEY` the whole workshop runs on rules. `GET /api/docagent/status` and the badge on the page say which mode is active.

### Limits and safety

- Documents up to 20,000 characters; imported files up to 2 MB, parsed in the browser (a minimal zip reader for `.docx`).
- Rate limit: 20 requests per minute per client on `/api/docagent/*`.
- The analysis stream stops the Gemini calls when the browser disconnects.

## Files

```
packages/shared/src/index.ts           DocReport, DocEdit, DocIssue, ExhibitDraft… (contract)
apps/api/src/docagent/
  docagent.controller.ts               routes, SSE
  docagent.service.ts                  orchestrator, edit validation and merging
  gemini.service.ts                    Gemini client (structured JSON output)
  engine/text.ts                       language, sentences, readability, years, header fields
  engine/{analyst,corrector,checker,archivist,synthesizer,editor}.ts
                                       one file per agent: rules + schema + prompt
apps/api/test/unit/docagent.spec.ts    rules engine tests
apps/web/src/pages/docagent.tsx        the workshop page
apps/web/src/features/docagent/        API client, preview, panels, chat, import, export, samples
```

## Run it

```bash
npm run api:dev            # API on :3000 (needs the database, see the main README)
npm run dev --workspace @museum/web
# open http://localhost:5173/atelier and click “Exemple” / “Sample”, then “Run the agents”
```

To turn on Gemini, create a free key at https://aistudio.google.com/apikey, set `GEMINI_API_KEY` in `apps/api/.env` (or the root `.env`) and restart the API. The badge then reads *Agents connected to gemini-3.8-flash*.
