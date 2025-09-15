
# Design & Approach Strategy

## 1) Problem & Goals
Manual Excel interviews are slow and inconsistent. We need an **automated, fair, and scalable** mock interviewer that:
- Conducts a **structured multi-turn** interview
- **Evaluates** answers (objective tasks + subjective explanations)
- Behaves like an **agent** (state, probing, hints)
- Produces a **constructive feedback report**

**Success metrics:** time-to-screen ↓70%, inter-rater reliability ↑, candidate NPS ≥ 60, hiring throughput ↑.

## 2) User Journeys
- **Candidate**: Receives link → Consent → Guided interview → Hands-on tasks → Summary report.
- **Recruiter/Analyst**: Configures role/level → Reviews analytics & transcripts → Calibrates question bank.
- **Admin**: Manages content, rubrics, and versioning.

## 3) System Overview
- **Frontend**: React/Next.js or Vite+React with Tailwind; **Handsontable + HyperFormula** for spreadsheet.
- **Agent Orchestrator**: Finite-state machine (FSM) controlling stages; stores interview state.
- **Evaluation**:
  - **Deterministic**: Compare sheet cell values; parse formula signatures; detect hardcoding.
  - **LLM-based**: Score free-text explanations with **rubric prompts** for consistency.
- **Storage**: Postgres for interviews, attempts, scores, and analytics.
- **LLM**: GPT-4o (prod) / gpt-4o-mini (cost-saving) with a structured JSON schema.
- **Hosting**: Vercel (frontend), Fly.io/Railway (backend), Neon/PlanetScale (DB).

## 4) Interview Flow (FSM)
States: `intro → baseline → hands_on → scenario → finished`
- **intro**: greet, consent, instructions
- **baseline**: simple theory Qs
- **hands_on**: on-sheet tasks (with timers, hints, and partial credit)
- **scenario**: process thinking (cleaning, pivoting, summarization)
- **finished**: scored report + resources

## 5) Question Taxonomy
- **Formulas**: ABS/REL refs, SUMIF/S, XLOOKUP, INDEX/MATCH, IF/IFS, TEXT/DATE, array formulas
- **Data tools**: Sort/Filter, Remove Duplicates, Flash Fill
- **Pivot & Charts**: build pivot, slicers, chart selection
- **Power Query**: normalize dates, unpivot, joins
- **VBA basics** (optional)
- **Shortcuts & productivity**

Difficulty bands: L1 (junior), L2 (intermediate), L3 (advanced).

## 6) Evaluation Strategy
- **Hands-on**: canonical outputs in target cells; allow tolerance; inspect formulas for `$`, ranges, lookup signatures.
- **Free-text**: LLM with structured rubric (criteria + weights) → JSON scores.
- **Anti-cheat**: detect pasted constants, time anomalies, unrealistic keystrokes, copy/paste ratio.

## 7) Cold Start Plan
- **Seed tasks** from SMEs; create **synthetic sheets**.
- Generate **few-shot exemplars** and **self-play transcripts** to stabilize LLM behavior.
- Add **human-in-the-loop** sampling for rubric drift; maintain calibration sets.
- Telemetry → item difficulty & discrimination → update question selection (IRT-lite).

## 8) Data Model (sketch)
- `interview(id, candidate_id, role, level, started_at, finished_at, score_total)`
- `message(id, interview_id, role, text, ts)`
- `task_result(id, interview_id, tag, score, notes, evidence)`
- `sheet_snapshot(id, interview_id, ts, json)`

## 9) Security & Privacy
- PII minimization; consent banners; data retention policy.
- Row-level security in DB; audit trails.
- Rate limiting + bot controls.

## 10) Stack Justification
- **Handsontable + HyperFormula** → Excel-like UX & formula engine.
- **React + Tailwind** → fast delivery, consistent UI.
- **OpenAI GPT-4o** → strong reasoning & JSON output; fallback to gpt-4o-mini.
- **Postgres** → analytics-friendly, strong constraints.

## 11) Deployment
- Frontend: Vercel (static build), edge runtime for lightweight APIs.
- Backend: Fly.io/Railway containers; CRON for analytics.
- DB: Neon serverless Postgres.
