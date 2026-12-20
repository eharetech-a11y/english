# English Path: تعلّم الإنجليزية من A0 إلى B2

A mobile-first, offline-capable English-learning PWA for Arabic speakers, built on a CEFR roadmap (A0–A1 → A2 → B1 → B2).

- **A0–A1:** the only Arabic level. Lessons are explained in Arabic (full RTL), with English examples and Arabic translations.
- **A2, B1, B2:** English only, with no Arabic anywhere. Vocabulary uses English `definition`s instead of translations.
- **Shared pages** (home, review, plan, progress, placement) use the learner's current level's language: Arabic for A0–A1, English otherwise.
- **Palette:** blue `#4F6BED` (primary), pink `#EC4FB5` (accent), navy `#0B1222`, gray `#9198AD`, off-white `#F4F4FB`, defined as tokens in `src/app/globals.css`.
- Every lesson follows the same 7 steps at every level: **Grammar** (with pronunciation and common mistakes) → **Vocabulary** → **Listening** (dialogue plus a reading text) → **Shadowing** → **Speaking** → **Writing** → **Review** (practice, end-of-lesson test and summary). The step list lives in `src/lib/lessonSteps.ts`.

**Stack:** Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS 4. There are no other runtime dependencies.

---

## Setup

```bash
# Node 20.9+ (tested on Node 26)
npm install
cp .env.example .env.local     # optional, see "Environment"
npm run validate:content       # check lesson JSON
npm run dev                    # http://localhost:3000
```

Production:

```bash
npm run build && npm start
```

> The service worker registers **only in production** (`npm run build && npm start`), so dev mode always shows fresh code.
> Microphone recording needs HTTPS (or `localhost`).

| Script | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build / server |
| `npm run typecheck` | Generates route types (`next typegen`) and runs `tsc` |
| `npm run validate:content` | Validates every lesson, level and placement file |

### Environment

| Variable | Purpose |
|---|---|
| `CONTENT_API_URL` | Optional. Load content JSON from a CMS/CDN (same folder layout as `/content`) using Next.js `fetch` caching. |
| `REVALIDATE_SECRET` | Bearer token for `POST /api/revalidate`. |
| `NEXT_PUBLIC_SYNC_ENABLED` | `true` turns on optional cross-device sync. |
| `SYNC_TOKEN_SECRET` | Pepper used when hashing sync codes on the server. |

---

## Project structure

```
content/                         ← all learning content (JSON)
  placement.json                 ← 24-question level test (A1–B2)
  levels/
    a0-a1/level.json             ← goals, grammar, weekly plan, progress check, units
    a0-a1/lessons/*.json         ← 5 complete A0 lessons
    a2/level.json
    b1/level.json
    b1/lessons/present-perfect-vs-past-simple.json   ← sample English-explained lesson
    b2/level.json
public/
  sw.js                          ← service worker (offline lessons, asset/audio cache)
  icons/                         ← PWA icons (SVG)
  audio/, images/                ← optional pre-recorded audio / pictures (cached 1 year)
scripts/validate-content.mjs
src/
  app/
    layout.tsx                   ← RTL root, fonts, theme (no flash), nav, SW registration
    page.tsx                     ← dashboard: streak, today's task, due cards, level progress
    levels/page.tsx              ← all levels
    levels/[level]/page.tsx      ← units + lessons, goals, resources, "download for offline"
    levels/[level]/[lesson]/page.tsx  ← lesson (SSG + ISR)
    review/page.tsx              ← spaced-repetition flashcards
    placement/page.tsx           ← level test
    plan/page.tsx                ← weekly plan + progress check per level
    progress/page.tsx            ← stats, heatmap, settings, export/import, sync
    offline/page.tsx             ← fallback for pages that are not cached
    manifest.ts                  ← web app manifest
    api/revalidate/route.ts      ← on-demand ISR
    api/sync/route.ts            ← optional progress sync
  components/
    lesson/LessonPlayer.tsx      ← 7-step lesson flow
    lesson/sections.tsx          ← explanation, vocab, listening, reading, speaking/shadowing, writing
    lesson/LessonLang.tsx        ← ar/en lesson language + direction
    exercises/                   ← Mcq, FillBlank, Matching, SentenceBuilder, ExerciseSet
    RecordCompare.tsx            ← record → play back → compare with model (+ word score)
    review/Flashcards.tsx, placement/, plan/, progress/, dashboard/, levels/
    Rich.tsx                     ← safe inline markup: **bold**, `English chip`
  lib/
    content/types.ts             ← content model
    content/server.ts            ← cached loaders (fs + unstable_cache, or fetch + revalidate)
    progress/store.ts            ← local-first store (IndexedDB + localStorage mirror)
    progress/merge.ts, sync.ts   ← conflict-free merge, optional sync client
    storage/kv.ts                ← tiny IndexedDB wrapper with fallback
    srs.ts                       ← SM-2 spaced repetition
    tts.ts                       ← audio file → Web Speech API fallback
    placement.ts, dates.ts, levelStats.ts, shuffle.ts
```

---

## Content: the first 5 A0 lessons (examples)

| # | Lesson | Grammar focus | Arabic-speaker pitfalls covered |
|---|---|---|---|
| 1 | مرحبًا! التحية والتعريف بالنفس | Hello, greetings by time, *My name is / I'm / I'm from* | missing *is*, *Good night* as a greeting, /p/ vs /b/, ث in *thank you* |
| 2 | الحروف الإنجليزية وتهجئة اسمك | 26 letters, capitals, vowels, spelling, *at / dot* | E vs I, G vs J, /v/, capitalising *I* and names |
| 3 | فعل الكينونة am / is / are | pronouns, be, contractions, negatives, questions | *She teacher*, *I am agree*, *it* for objects, *Yes, I'm* |
| 4 | الأرقام 0–20 والعمر | numbers, tens, *How old are you?*, phone numbers | *I have 25 years*, *thirTEEN* vs *THIRty*, *forty* spelling |
| 5 | أداتا التنكير a / an | a/an by sound, jobs, *What's this?*, adjective order | *This is book*, *I'm teacher*, *an university*, *a car big* |

Each lesson contains: objectives, 3–5 explanation steps with tables and examples, 2–3 pronunciation notes, 4–6 common mistakes, 11–14 vocabulary items (IPA, emoji, example), a dialogue with 3–4 questions, a reading text with questions, speaking prompts with model answers, survival phrases, 4 shadowing lines, a writing task with a checklist and model text, 10–11 practice exercises (MCQ, fill-in, matching, sentence building, listening), an 8–9 item test (pass mark 70%), and a summary.

All 51 lessons listed in the `level.json` files now exist: 20 for A0–A1, 12 for A2, 10 for B1 and 9 for B2. A lesson listed without a file shows faded and can't be opened.

### Adding a lesson

1. Add the slug to a unit in `content/levels/<level>/level.json`.
2. Create `content/levels/<level>/lessons/<slug>.json` (copy an existing lesson and follow `src/lib/content/types.ts`).
3. Run `npm run validate:content`.
4. Deploy, or call `POST /api/revalidate` with `{"tag":"level:<level>"}`. New lessons are rendered on first request (`dynamicParams`) and then cached.

Inline markup in any text: `**bold**`, and `` `English text` `` makes an LTR chip the learner can tap to hear. Lessons in A2–B2 must contain no Arabic: `npm run validate:content` fails if any is found.

---

## Caching and performance

| Layer | How |
|---|---|
| **Pages** | Lesson and level pages are prerendered at build time (`generateStaticParams`) and use ISR with `export const revalidate = 3600`. |
| **Data** | `src/lib/content/server.ts` reads JSON through `unstable_cache` (tags `content`, `level:<id>`, `lesson:<level>/<slug>`). With `CONTENT_API_URL` set, it uses `fetch(url, { next: { revalidate: 3600, tags } })`. |
| **On demand** | `POST /api/revalidate` with header `Authorization: Bearer $REVALIDATE_SECRET` and body `{"tag":"content"}` or `{"tag":"lesson:a0-a1/verb-to-be","path":"/levels/a0-a1/verb-to-be"}`. This uses `revalidateTag(tag, "max")` (stale-while-revalidate). |
| **Audio** | Lesson items may set `audio: "/audio/…mp3"`. Files are served with `Cache-Control: immutable, 1 year` and cached cache-first by the SW. Without a file, the browser's built-in TTS is used (no network). |
| **Offline (PWA)** | `public/sw.js`: pages use network-first (3 s timeout) → cache → `/offline`. `/_next/static` and media are cache-first. The **"⬇️ تنزيل الدروس"** button on a level page pre-caches every lesson plus its JS/CSS. Updates show a "new version" banner. |
| **Progress** | Local-first: IndexedDB (mirrored to localStorage) and works offline. Export/import as JSON. |

### Optional sync / login

With `NEXT_PUBLIC_SYNC_ENABLED=true`, the Progress page offers a **sync code** (128-bit, shown only on the device). Entering the code on another device merges progress. The merge unions completed steps, keeps the best scores and the latest flashcard reviews, so devices never overwrite each other.

- The server stores only `sha256(secret:code)` → JSON in `./.data/sync/` (file store, good for a single self-hosted server).
- **For serverless hosting (Vercel etc.)** replace `syncStore` in `src/lib/server/syncStore.ts` with a database (Postgres/Prisma, Supabase, Redis).
- **For real accounts**, swap the bearer code for your auth provider's session (Auth.js, Supabase Auth, Clerk) in `src/app/api/sync/route.ts`. The client and merge logic stay the same.

---

## Features checklist

- 4 levels → units → lessons, generated from the roadmap (goals, grammar, vocabulary topics, skills advice, resources)
- Arabic RTL lessons for A0–A1; English-only lessons for A2–B2
- Step-by-step explanations, pronunciation notes, common mistakes for Arabic speakers
- Vocabulary with TTS (normal + slow), IPA, examples, emoji or image
- Quizzes, fill-in-the-blank, matching, sentence building, listening questions
- Listening with the roadmap's 3-pass method (no text → text → no text)
- Speaking and shadowing with **record & compare** (model → you) and an optional word-match score (Web Speech recognition, Chrome/Edge/Safari)
- Writing tasks with autosave, sentence counter, checklist, and model text
- End-of-lesson test (70% to complete) and summary
- Daily streak, activity heatmap, daily goal
- Spaced-repetition flashcards (SM-2), filled automatically from completed vocabulary
- Placement test (A1–B2, 70% rule)
- Weekly plan per level (check off days per ISO week) and the roadmap's progress-check questions
- Dark/light mode with no flash, mobile bottom nav, desktop top nav, reduced-motion support

## Notes and limits

- Text-to-speech quality depends on the voices installed on the device. Choose a voice and speed under **تقدّمي → الإعدادات**. For consistent quality, add recorded MP3s via the `audio` fields.
- Speech recognition (word score) is not available in Firefox. Recording and comparison still work there.
- Vocabulary pictures use emoji by default (zero bytes, offline). Set `image: "/images/…"` to use real pictures.


git add -A
git commit -m "Redesign: new palette, Arabic only for A0–A1"
git push -u origin main