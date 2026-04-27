# DeutschDebug

> German grammar, debugged.

DeutschDebug is a personal German acquisition engine. It does not try to replace the hours of input and output you must put in to reach C1. It tries to make every minute count more.

## What it does

- **X-Ray** any German sentence into its case map, verb frame, compounds, and the English-vs-German thought-shape contrast.
- **Compose**: type what you want to say in English, get the German a native would actually say, with full structural breakdown.
- **Check**: write your own German, get every error caught and tagged. All errors auto-log into spaced review.
- **Review**: FSRS-scheduled review queue of mistakes and drills. Cards return until they stop coming back.
- **Drills**: generated on demand from your weakest concept, using your own past mistakes as fuel.
- **Phrases**: generate topic packs of phrases that natives actually use in daily life — ordering coffee, talking about ML, complaining politely.
- **Vocabulary**: every word the system has met for you, with gender, plural, encounter count, and last-seen.
- **Knowledge growth**: every analysed sentence enriches a SQLite-backed knowledge base. Concept strength tracked per grammar pattern. Weakness drives drill generation.

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript
- `node:sqlite` — zero-native-build local DB
- `ts-fsrs` — modern spaced repetition (FSRS)
- Google Gemini via `@google/genai` — free tier
- Tailwind CSS — minimal dark UI
- Zod — strict response validation

No native build steps. No external services besides the free Gemini API. The whole knowledge base is one local SQLite file.

## Setup

### 1. Prerequisites
- **Node.js**: Version 22 or higher is required for `node:sqlite`.
- **Gemini API Key**: Get a free API key at [Google AI Studio](https://aistudio.google.com/apikey).

### 2. Installation
Install the project dependencies:
```bash
npm install
```

### 3. Environment Configuration
Copy the example environment file and add your API key.

**For Mac/Linux:**
```bash
cp .env.example .env.local
```

**For Windows (PowerShell):**
```powershell
Copy-Item .env.example .env.local
```

**For Windows (Command Prompt):**
```cmd
copy .env.example .env.local
```

After copying, open `.env.local` in your editor and set your `GEMINI_API_KEY`:
```env
GEMINI_API_KEY=your_api_key_here
```

### 4. Running the Development Server
Start the Next.js development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the app.

## UI & Assets
The project's favicon has been updated to match the simple, text-based **"DD"** logo used in the app's dashboard to ensure a cohesive visual identity across the board.

## Architecture

```
app/
  api/             Server-only API routes (Node runtime)
  page.tsx         Dashboard
  xray/            German sentence x-ray
  compose/         English -> German
  check/           Error checker (auto-logs mistakes)
  review/          FSRS review queue
  mistakes/        Mistake browser
  vocabulary/      Encountered words
  phrases/         Daily-life phrase packs

lib/
  concepts.ts      German grammar concept taxonomy (single source of truth)
  schema.ts        SQLite DDL (embedded)
  schemas.ts       Zod schemas for Gemini structured output
  prompts.ts       Prompt templates + schema text
  gemini.ts        Gemini client with JSON validation
  fsrs.ts          FSRS adapter
  store.ts         All DB operations
  db.ts            SQLite connection + auto-migrate
  utils.ts         Tiny helpers

components/
  XRayView.tsx     The main analysis renderer (used by xray + compose)
  CaseChip.tsx     Color-coded case + gender chips
  ConceptBadge.tsx Concept badges with category color
  Nav.tsx          Top nav
  StatsCards.tsx   Dashboard stats
  ui.tsx           Button/Card/Input primitives
```

### Data model

- `sentences` — every analysed German sentence (deduped by hash)
- `analyses` — JSON payload of each x-ray / compose result
- `vocab` — encountered lemmas with gender/plural/valency, encounter count
- `concepts` — grammar concept taxonomy (seeded from `lib/concepts.ts`)
- `concept_strength` — per-concept encounters/failures/successes
- `mistakes` — every caught error, with FSRS state per row
- `mistake_concepts` — many-to-many link
- `drills` — generated micro-exercises, with FSRS state per row
- `phrases` — generated daily-life phrase packs

### Why this design

- **Local-first**: one SQLite file. No login. No vendor. Backup = copy a file.
- **API model only**: free Gemini tier covers daily use. Local 1-bit/4-bit models hallucinate German grammar in ways that would poison the mistake log. We can revisit local inference once we have a curated dataset.
- **Knowledge graph as relational tables**: concepts + concept_strength + mistake_concepts + verb valency in `vocab.valency` is enough graph structure for v1. Neo4j would be premature.
- **FSRS not SM-2**: better retention curves with fewer reviews.
- **Real-life sentences**: `phrases` table with topic-driven generation. Prompt enforces "no Duolingo nonsense".
- **Mistake-driven drills**: drill generation reads recent mistakes for the target concept and tells Gemini to attack the exact pattern you fail.

## Daily flow

1. **Compose**: pick three things you want to say today. Read the German, the literal back-translation, the thought-shape contrast.
2. **Check**: write some German. Let DeutschDebug catch every error. Each error becomes an FSRS card.
3. **Review**: clear the due queue. Mistakes that come back are mistakes you don't actually own yet.
4. **Phrases**: generate one topic pack you care about. Read aloud.
5. **X-Ray**: paste any German you encounter (subtitles, articles, comments). See the structure.

The system grows. After a week you have a personal corpus — your sentences, your errors, your concepts.

## Future scope

- **Desktop**: wrap with Tauri 2. Same web app, native installer, offline once cached.
- **Mobile**: Capacitor or React Native rewrite. Same SQLite, same APIs.
- **Audio**: TTS via browser SpeechSynthesis (free) for shadowing. ElevenLabs/PlayHT for higher quality once budget exists.
- **Listening**: import YouTube/podcast transcripts, run sentence-by-sentence x-ray.
- **OCR**: paste a screenshot of a German textbook page, get x-ray on each sentence.
- **Local fallback model**: once we have 1k+ high-quality x-ray examples, fine-tune a Qwen3-4B / Gemma 3 4B for offline use.
- **Tutor handoff**: export weak concepts + recent errors as a PDF/markdown brief for an italki/Preply tutor session.
- **Multi-user / cloud**: swap SQLite for Postgres + per-user rows. Keep API surface identical.
- **Knowledge graph view**: render concept_strength + mistake links as an actual graph (D3 or Cytoscape) once enough data exists.
- **Public release**: the architecture is solo-user-first. Cross-platform release is a swap of the persistence layer plus auth.

## Notes

- `node:sqlite` is marked experimental but is stable in Node 22.5+. The warning at startup is harmless.
- Gemini free tier limits as of late 2025: ~15 RPM, ~1500 RPD on `gemini-2.5-flash`. Plenty for personal use.
- All Gemini outputs are stored. After 6+ months you have your own dataset for fine-tuning.

## Licence

Personal project. Pick whatever licence fits when releasing publicly.
