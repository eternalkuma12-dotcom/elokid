# ARCHITECTURE.md — EloKid

Compact structural map. Update only when structure changes (new route, shared
component, lib module, or DB table). Last reviewed: 2026-12-28.

## Routes (`src/routes/`, TanStack file-based)
| File | Path | Purpose |
|------|------|---------|
| `__root.tsx` | — | Root layout: nav shell, error boundary, page transitions |
| `index.tsx` | `/` | Home — "Luyện nói AI": webcam mouth-cue + vocab card + mic practice |
| `ban-do-hoc.tsx` | `/ban-do-hoc` | Learning map — 3 islands (done / unlocked / locked), lesson lists |
| `bao-cao-tien-do.tsx` | `/bao-cao-tien-do` | Progress report — 7-day chart, 6 tones, tips, reset |
| `README.md` | — | Notes for the routes folder |

## Shared components
- `src/components/elokid/` — domain UI:
  - `AppNavigation.tsx` — top nav (3 items, animated transitions)
  - `WebcamPanel.tsx` — live webcam + mouth-region landmarks (MediaPipe tasks-vision)
  - `Fox.tsx` — cartoon fox mascot / mouth-shape model
  - `IslandIllustration.tsx` — map island artwork + state
  - `RiverGame.tsx` — mini-game: fox jumps the stream on a correct answer
  - `DanhVanPanel.tsx` — "Đánh vần" (sound-it-out) exercise: speaks/checks each syllable part
- `src/components/ui/` — shadcn-style Radix primitives (button, card, tabs, …). Reuse
  these; don't rebuild primitives.

## Lib (`src/lib/`)
| Module | Role |
|--------|------|
| `lessons.ts` | Word bank — 11 vowels + 6 tones, mouth-shape tips |
| `lesson-progress.ts` | Per-lesson progress + star calc |
| `progress.ts` | Daily/tone progress persisted to **localStorage** (source of truth) |
| `speech.ts` | Web Speech API (vi-VN) recognition helpers + mic fallback path |
| `speech-recognition.ts` | Shared `SR` types + `getRecognitionCtor()` (used by `index.tsx` + `DanhVanPanel`) |
| `pronounce.ts` | Word-match scoring: `isCorrectWord` (tone-insensitive, rejects sound-outs) |
| `speak.ts` | Plays bundled Vietnamese clips from `public/audio/` (VNI file names); new words need a clip |
| `danh-van.ts` | Splits a syllable into âm đầu / vần / thanh → spoken đánh vần steps |
| `error-capture.ts`, `error-page.ts`, `error-reporting.ts` | Error capture → console (swap for own telemetry) |
| `utils.ts` | `cn()` + small helpers |

## Hooks (`src/hooks/`)
- `use-mobile.tsx` — mobile breakpoint detection.

## Data / persistence
- **No database / no `supabase/` dir yet.** All user progress lives in `localStorage`
  (see `progress.ts` / `lesson-progress.ts`). If a backend is added (TanStack
  server routes + your own provider), add a "DB tables" section here.

## Tests
- `src/test/` + colocated `*.test.ts(x)`. Run with `npm run test` (Vitest + jsdom).
