# CLAUDE.md — EloKid

EloKid: Vietnamese pronunciation web-app for kids 3–8. **Lovable-managed** project.
Read `AGENTS.md` for Lovable rules. Read `ARCHITECTURE.md` for the route/component map.

## Stack (do not change without being asked)
- Vite 8 + React 19 + TypeScript (strict)
- TanStack Start + TanStack Router (file-based routes in `src/routes/`)
- Tailwind CSS v4 (`@tailwindcss/vite`), Radix UI, shadcn-style `src/components/ui/`
- Vitest + Testing Library. Package manager: **bun** (fallback `npm`).
- This is NOT a Next.js app. Do not convert it.

## Token discipline (hard rules)
1. Before opening a file, consult `ARCHITECTURE.md`, then use `grep`/symbol search
   and line-range reads. Open a whole file only when you must edit it or the ranges
   aren't enough.
2. Do NOT re-read `package.json`, `tsconfig.json`, `vite.config.ts`, `eslint.config.js`,
   or any schema/migration file unless a dependency, config, or migration just changed
   in this session. Trust `ARCHITECTURE.md` for structure.
3. Keep `ARCHITECTURE.md` current, and update it ONLY when structure changes — a new
   route, table, shared component, or lib module. Routine edits to existing files do
   not touch it.
4. Prefer editing existing files over adding new ones. No speculative abstractions.

## Lovable boundaries (see AGENTS.md)
- Never hand-edit `supabase/migrations/` or `drizzle/`, or any file whose header says
  it is auto-generated. Ask Lovable for schema changes.
- No secret values in the repo. Keep `LOVABLE_API_KEY` out of browser code.
- Never force-push or rewrite pushed history — it corrupts Lovable's history.
- Keep the connected branch in a working (building) state on every push.

## Conventions
- Routes are file-based; route path mirrors filename (`ban-do-hoc.tsx` → `/ban-do-hoc`).
- UI text is Vietnamese; keep copy and tone child-friendly. Don't anglicize strings.
- Progress is stored in `localStorage` via `src/lib/progress.ts` — there is no DB yet.
- Speech uses the Web Speech API via `src/lib/speech.ts`; always keep the
  mic-unsupported / denied fallback path working.

## Commands
- `bun run dev` — dev server (Vite)
- `bun run build` — production build (must pass before deploy)
- `bun run test` — Vitest once
- `bun run lint` / `bun run format` — ESLint / Prettier

## Workflow: /verify-ui
When asked to `/verify-ui`, or before any deploy, run this loop:
1. Ensure a dev server is up: reuse one on the dev port if present, else `bun run dev`.
2. With the Playwright MCP, open the affected route(s) and capture **desktop
   (1280×800)** and **mobile (iPhone 390×844)** screenshots.
3. Check the browser console for errors/warnings on each route; report them.
4. Fix any layout breakage, overflow, or runtime error found. Re-screenshot to confirm.
5. Run `bun run lint` and `bun run test`, then `bun run build`.
6. Only report "verified" when build + tests pass AND screenshots are clean. If
   anything fails, say exactly what, with the output — never claim success on a skip.

## Doing work
- Prefer small, reversible edits. For irreversible/outward actions (deploy, push,
  delete, overwrite), confirm once first.
- Report honestly: failing tests, skipped steps, and assumptions stay visible.
