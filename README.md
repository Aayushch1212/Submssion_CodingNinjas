
# AI-Powered Excel Mock Interviewer · PoC

This is a **frontend PoC** implementing a structured Excel interview with:
- Multi-stage agentic flow (baseline → hands-on → scenario → summary)
- Built-in sheet to attempt simple Excel-like tasks
- Rule-based evaluation (values + formula signature hints)
- Immediate feedback and final summary

> **No server, no API keys needed**. Everything runs in the browser.
> You can later plug in an LLM for richer probing and feedback.

## Quick start

```bash
npm i
npm run dev
```

Open http://localhost:5173

- Type **start** to begin
- Answer baseline questions in chat
- Fill the sheet:
  - C2: `=B2*0.1` → should compute 10
  - Put `1002` in D2 (Row 7 Col 4 in this PoC)
  - E2: `=VLOOKUP(D2, A2:B5, 2, FALSE)` → should compute 40
  - G2: `=SUMIF(A2:A5, ">=1003", B2:B5)` → should compute 90
- Type **done**, answer the scenario prompt, then type anything to generate your summary.

## Notes

- The sheet is a minimal, custom grid. In production, use **Handsontable + HyperFormula** for real Excel-like formulas and pivot tables.
- The evaluation is rule-based for the PoC; production should use:
  - Deterministic checks on result values/formulas
  - LLM-based rubric for free-text answers
  - Anti-hardcoding detection
  - Adaptive next-question selection based on performance

## Next steps (suggested)

- Replace custom grid with Handsontable+HyperFormula for full formula support.
- Persist transcripts/results to a backend (Postgres) and add admin dashboards.
- Plug in an LLM for probing, hints, and richer summaries.
- Add pivot-table/PQ tasks and file-upload flows.
