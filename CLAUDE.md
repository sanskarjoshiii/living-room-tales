# CLAUDE.md — HomeTales

Spec: `README.md` (source of truth). Plan: `PLAN.md` (do phases in order).

## Ground rules

- TypeScript strict everywhere. Shared types and Zod schemas live **only** in `packages/shared`.
- `packages/engine` is **pure**: no I/O, no `Date.now()` (time is passed in), no `Math.random()` (use the seeded RNG).
- The server is in charge. Never trust client time, scores or correctness.
- Never send correct answers, `isTrueVersion` or other players' answers to clients before `REVEAL`. Test this.
- AI output is untrusted. Always validate it with Zod plus the checks in `README.md` §18.2. The AI never sets the true year or owner.
- Never log story text, transcripts, prompts, model output, tokens or media keys.
- Secrets come only from env or Secrets Manager, never the web bundle. Keep `.env.example` up to date with placeholders.
- Local default is `AI_PROVIDER=mock`, `STT_PROVIDER=mock`. Tests never call real AWS or Wispr.
- Keep changes small and focused. Don't swallow errors silently. Errors return `{ error: { code, message } }`.
- **Done means:** `pnpm typecheck && pnpm lint && pnpm test` pass (plus `pnpm e2e` once it exists, for gameplay changes). One commit per finished task.
