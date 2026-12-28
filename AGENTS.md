# AGENTS.md — EloKid

Standalone project (ejected from Lovable). No external editor syncs to this
repo; `main` on GitHub is the source of truth.

> [!IMPORTANT]
> Avoid rewriting published git history — force-pushing, or rebasing/amending/
> squashing commits that are already pushed. Keep the connected branch in a
> working (building) state on every push.

## Boundaries

- **Database.** There is no database yet; progress lives in `localStorage`
  (`src/lib/progress.ts`). If you add a backend, do it via TanStack server
  routes/functions and your own provider, and document tables in `ARCHITECTURE.md`.
- **Generated files.** Do not hand-edit a file whose header says it is generated,
  or the build output in `.output/` and `.wrangler/`.
- **Secrets.** No secret values in the repo. Use `.env` (git-ignored) locally and
  Cloudflare Worker secrets / environment variables in production.
