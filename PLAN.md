# HomeTales: Build Plan (for Claude Code)

This is the step-by-step build plan. **README.md is the spec** (rules, data model, protocol, AI contracts, deployment). This file says **what to build, in what order, how to check it, and the exact prompt to give Claude Code** for each step.

> Work top to bottom. Don't start a phase until the previous phase's **Exit check** passes.
> Priority tags: **P0** = must ship for the demo · **P1** = should ship · **P2** = nice to have (cut first).

---

## 0. Before writing code (humans, ~1 hour)

- [ ] Read the **Winter Hacks rules**: deadline, submission format, whether a sponsor tech must be used, and whether team or AWS credits are provided.
- [ ] Create the GitHub repo `hometales` (private until submission) and add teammates.
- [ ] AWS account ready: billing alarm set, **Bedrock model access requested** in the chosen region (approval can take time, so do this first).
- [ ] Create a Wispr Flow developer account (platform.wisprflow.ai) and an API key. Read their **Request Schema** page for the accepted audio formats.
- [ ] Pick 1 Polly neural voice that sounds good for Indian English / Hindi, and note its ID.
- [ ] Record the **demo family assets**: 5 short voice clips, 3–5 old-style photos (your own or CC0, not anyone's private photos without consent).
- [ ] Decide on the task split (suggested: A = engine + backend, B = 3D TV, C = phone UI + Story Base + voice).

---

## 1. Working rules for Claude Code

Put this in `CLAUDE.md` at the repo root:

```markdown
# CLAUDE.md — HomeTales

Spec: README.md (source of truth). Plan: PLAN.md (do phases in order).

## Rules
- TypeScript strict everywhere. Shared types/schemas ONLY from packages/shared (Zod).
- packages/engine is PURE: no I/O, no Date.now() (time is passed in), no Math.random() (use seeded rng). 100% unit-tested.
- Server is authoritative. Never trust client time, scores, or answers' correctness.
- Never send correct answers / isTrueVersion / others' answers to clients before REVEAL. Test this.
- AI output is untrusted: always validate with Zod + the business checks in README §18.2. Never let AI set the true year/owner.
- Never log story text, transcripts, prompts, model output, tokens or media keys.
- Secrets only from env / Secrets Manager. Never in web bundle. Keep .env.example updated with placeholders.
- Keep changes surgical. No unrelated refactors, renames, dependency upgrades, or new vendors without asking.
- No fake functionality or silent catch blocks. Errors return { error: { code, message } }.
- Default local mode = AI_PROVIDER=mock, STT_PROVIDER=mock. Tests must never call real AWS/Wispr.

## Definition of done (every task)
pnpm typecheck && pnpm lint && pnpm test   (and pnpm e2e for gameplay changes)
Report: Changed / Verified / Next. State any check you did not run and why.

## Commands
pnpm dev | pnpm test | pnpm e2e | pnpm typecheck | pnpm lint | pnpm seed:demo | pnpm cdk:diff | pnpm cdk:deploy
```

**How to use Claude Code for each phase**
1. Start in **plan mode**: "Read README.md and PLAN.md Phase N. Propose a plan. Don't write code yet."
2. Review the plan, then approve it.
3. Paste that phase's **Prompt** (below).
4. When it finishes, run the **Exit check** yourself, then commit: `git commit -m "phase N: ..."`.
5. If something is wrong, give it the exact error or failing test. Don't say "it doesn't work."

---

## 2. Timeline overview

The hours below are **estimates** for a 2–3 person team. Scale them to your actual deadline.

| Phase | What | Priority | Est. hours |
|---|---|---|---|
| 1 | Monorepo scaffold + tooling | P0 | 1–2 |
| 2 | Shared schemas + pure game engine + scoring | P0 | 4–6 |
| 3 | Local server + realtime + phone controller (2D) | P0 | 5–7 |
| 4 | TV screen: 3D room, avatars, camera, frames | P0 | 6–8 |
| 5 | Story Base (CRUD, media upload) + auth | P0 | 4–6 |
| 6 | AI Game Master (analyze, validate, review/approve) | P0 | 4–6 |
| 7 | Voice: Wispr dictation, Polly host, voice clips | P0 | 3–5 |
| 8 | Wow layer: depth photo, props, reactions, SFX, podium | P1 | 4–6 |
| 9 | Keepsake page + rematch polish | P1 | 2–3 |
| 10 | AWS infrastructure (CDK) + deploy dev | P0 | 4–6 |
| 11 | CI/CD, prod deploy, observability | P1 | 2–3 |
| 12 | Demo mode, seed, testing pass, submission | P0 | 3–4 |

**Cut line if time runs short:** ship Phases 1–7 + 10 + 12. Inside Phase 8, keep only the **props appearing** and the **depth photo**.

---

## Phase 1: Monorepo scaffold (P0)

**Tasks**
- [ ] pnpm workspace containing `apps/web`, `packages/{shared,engine,ai}`, `services/{api,realtime,adapters,local-server}`, `infra`, `e2e`
- [ ] Root `tsconfig.base.json` (strict, `noUncheckedIndexedAccess`), project references, ESLint + Prettier
- [ ] Vitest workspace config, Playwright installed
- [ ] Vite React app with Tailwind and React Router; empty routes from README §10
- [ ] `.env.example` copied from README §21, `.gitignore` (includes `.env*` except the example), `CREDITS.md`, `CLAUDE.md` (from §1 above)
- [ ] Root scripts: `dev, build, typecheck, lint, test, e2e, seed:demo, cdk:diff, cdk:deploy`

**Prompt**
```
Read README.md §12, §13, §21, §22 and PLAN.md Phase 1. Scaffold the pnpm monorepo exactly as in README §13
with strict TypeScript, ESLint+Prettier, Vitest workspace, Playwright, Vite+React+Tailwind+React Router in apps/web
with empty placeholder routes for every route in README §10. Add root scripts listed in PLAN.md Phase 1.
Create .env.example from README §21 and CLAUDE.md from PLAN.md §1. Do not implement features yet.
Run pnpm install, pnpm typecheck, pnpm lint, pnpm test and show output.
```

**Exit check:** `pnpm typecheck && pnpm lint && pnpm test` pass · `pnpm --filter web dev` shows the placeholder routes.

---

## Phase 2: Shared schemas + pure game engine (P0)

**Tasks**
- [ ] `packages/shared`: Zod schemas for User, Item, Truth, ItemAnalysis (README §18.2), Room, Player, QueuedQuestion, Answer, every WS message (README §16), REST request/response types, constants (timers, limits, prop catalogue, room-code alphabet)
- [ ] `packages/engine`:
  - [ ] `rng.ts`: seeded PRNG (mulberry32), `shuffle`, `pick`
  - [ ] `scoring.ts`: every formula in README §4
  - [ ] `pickFormat.ts`: the algorithm in README §5
  - [ ] `reducer.ts`: `reduce(state, action, now) → { state, effects[] }` for every phase and action in README §15
  - [ ] Effects are plain data: `SCHEDULE_TIMER{phaseId, ms}`, `BROADCAST`, `SYNTH_TTS{lines}`, `GENERATE_KEEPSAKE`, `PERSIST`
  - [ ] `view.ts`: `toClientView(state, viewerUserId)` with the visibility rules in README §16
  - [ ] Rules: auto-pick on submit timeout, knownBy players sit out, early end when everyone has answered, 500 ms answer grace, host migration, disconnect grace of 2 min, rematch reset, tie-break
- [ ] Unit tests: at least 1 test per transition, per scoring formula and edge case (year off by 0/1/10/15; speed bonus at 0 s / full time; Great Story bonus at 29%/30%/70%/71%), and per leak case in `toClientView`

**Prompt**
```
Implement Phase 2 of PLAN.md. Build packages/shared (Zod schemas + constants from README §3–§6, §14–§18)
and packages/engine as a PURE reducer per README §15 with scoring (§4), pickFormat (§5), seeded rng,
and toClientView visibility rules (§16). No I/O, no Date.now, no Math.random in engine.
Write exhaustive Vitest tests listed in PLAN.md Phase 2, including a full simulated 3-round game
with 4 players using a fixed seed that asserts final scores. Run pnpm test and show coverage for packages/engine.
```

**Exit check:** engine coverage ≥ 90% · the simulated full game test passes · a test proves `isTrueVersion` and correct answers never appear in any non-REVEAL view.

---

## Phase 3: Local server + realtime + phone controller (P0)

**Tasks**
- [ ] `services/adapters`: a `Repo` interface with an `InMemoryRepo` (the DynamoDB repo comes in Phase 10), and `Clock` and `Timer` interfaces
- [ ] `services/realtime/handlers`: `onConnect`, `onDisconnect`, `onMessage`, `onTimer`. They are transport-agnostic: they take `(repo, broadcaster, timer, now)`. Load the room → reduce → conditional save on `version` (retry ≤ 3) → run effects
- [ ] `services/local-server`: express (REST) + `ws` (WS) wired to the same handlers. Local timers use `setTimeout` calling `onTimer`. Dev auth with `?devUser=` only when `STAGE=local`
- [ ] `apps/web/realtime`: WS client with reconnect/backoff, ping every 25 s, a Zustand store keeping the highest `version` and clock-drift correction from `serverNow`
- [ ] `/play` phone UI (2D, big buttons): join/avatar → lobby → submit picker (lists my READY items; mock items for now) → answer UIs for all 4 formats (True/Bluff buttons, year dial with ± and drag, player-name buttons, play-clip button) → "your story" screen → waiting → round leaderboard → final → rematch
- [ ] `/tv` placeholder (text only, for now): phase, timer, question text, answered count, scores
- [ ] Rate limiting per connection (README §20)

**Prompt**
```
Implement Phase 3 of PLAN.md. Create transport-agnostic realtime handlers in services/realtime that use
packages/engine, a Repo interface + InMemoryRepo in services/adapters, and services/local-server (express+ws)
using the SAME handlers with setTimeout timers and dev-only ?devUser auth (STAGE=local only).
Build the web WS client store and the full /play phone controller for all phases and all 4 formats
(mobile-first, 56px+ touch targets, Big mode toggle). Make /tv a simple text dashboard for now.
Seed mock READY items per devUser in local-server. Add a Playwright test: 1 TV + 3 phones play a full game
in mock mode, including one reconnect mid-question. Run pnpm test and pnpm e2e.
```

**Exit check:** a full 3-round game is playable on a laptop and 2 real phones on the same LAN · the e2e test passes · killing a phone's tab and reopening it restores its state.

---

## Phase 4: TV screen in 3D (P0)

**Tasks**
- [ ] `three/Room.tsx`: sofa, rug, lamp (flickering pointLight + bloom-lite emissive), window with fog and snow particles, TV cabinet, walls with N frame slots
- [ ] `three/Avatars.tsx`: capsule + face + 6 hats + player colours. Sitting positions for 2–8 players. Bounce on answer. Glow when storyteller. Greyed out when disconnected
- [ ] `three/CameraRig.tsx`: named targets (`overview`, `frame:i`, `sofa`, `window`, `podium`), driven by phase changes
- [ ] `three/Frames.tsx`: dark → lit with the photo texture on reveal
- [ ] HUD overlay (HTML): room code + QR (lobby), timer ring, question card, answered avatars, reveal card, leaderboard animation
- [ ] "Tap to start audio" overlay (browsers block audio autoplay)
- [ ] Performance budget from README §9 (dpr cap, lazy load, `<Suspense>` fallbacks)

**Prompt**
```
Implement Phase 4 of PLAN.md: the /tv 3D stage with @react-three/fiber + drei per README §9.
Components: Room, Avatars, CameraRig (named targets driven by game phase), Frames, and an HTML HUD
(QR code + room code in lobby, timer ring, question card, answered indicators, reveal card, animated leaderboard).
Use simple primitives (no external models yet). Respect the performance targets in README §9.
Add an audio-unlock overlay. Keep the phone UI untouched. Show me screenshots via Playwright of lobby, answering, reveal, leaderboard.
```

**Exit check:** 60 fps on the dev laptop (drei `<PerformanceMonitor>` / stats) · the camera moves on every phase · it looks cosy. **Ask a non-developer if it feels "warm."**

---

## Phase 5: Story Base + auth (P0)

**Tasks**
- [ ] Auth: Cognito Hosted UI with PKCE in the web app (`amazon-cognito-identity-js` or `oidc-client-ts`). Local mode uses devUser
- [ ] REST handlers (README §17): `/me`, `/items` CRUD, `/media/upload-url` (presigned **POST** with `content-length-range` and content type), `/media/view-urls` (with authorisation)
- [ ] Local server: a fake S3 (stores files on disk under `.local-media/`) exposing the same presign interface
- [ ] `/base` list with status chips. `/base/new` and `/base/edit` editor: title, story textarea, media picker (≤4 images, ≤1 video, client checks on size and duration, HEIC→JPEG conversion), voice-clip recorder (3–20 s, playback), truth fields (year picker, facts list, knownBy chips)
- [ ] Item status lifecycle from README §6
- [ ] `DELETE /items/{id}` deletes the media too
- [ ] Authorisation tests: user B cannot read, edit or view the media of user A's items

**Prompt**
```
Implement Phase 5 of PLAN.md: Story Base. REST handlers in services/api per README §17 (me, items CRUD,
media upload-url as presigned POST with size/type conditions, view-urls with the authorization rule in README §19),
wired into local-server with a disk-backed fake S3. Web: Cognito PKCE login (devUser bypass only when STAGE=local),
/base list, item editor (story, media with client-side limits, voice clip recorder 3–20s, truth fields), status chips.
Write authorization tests proving cross-user access is denied. Run all checks.
```

**Exit check:** create, edit and delete items with photos and a voice clip locally · the authorisation tests pass · the submit picker in `/play` now lists real READY items (use a temporary "mark ready" dev button until Phase 6).

---

## Phase 6: AI Game Master (P0)

**Tasks**
- [ ] `packages/ai`: `AiProvider` interface → `BedrockProvider` (Converse API, `BEDROCK_MODEL_ID` pinned, maxTokens 1500, timeout 25 s) and `MockProvider` (deterministic and schema-valid)
- [ ] Prompts per README §18.3 with `PROMPT_VERSION`. The story goes inside a `<story>` block marked as data
- [ ] `validateAnalysis(output, input)`: Zod plus every business check in README §18.2. On failure, retry once with the validation errors added to the message. Then fail cleanly
- [ ] `POST /items/{id}/analyze`: rate limit (30/day), status ANALYZING → NEEDS_REVIEW / REJECTED_BY_SAFETY / back to DRAFT on failure. Store `analysis` + `promptVersion` + `modelId`
- [ ] `/base/review`: one card per eligible format showing exactly what players will see. Approve / Edit (edits re-validated; the owner can't change `answerYear` away from `truth.year`) / Reject. `POST /items/{id}/approve`
- [ ] Engine integration: when a question is queued, copy the approved format's content into the `Q#` snapshot. For TRUE_OR_BLUFF, use the seeded RNG to pick `isTrueVersion`
- [ ] Keepsake Captioner prompt + mock (used in Phase 9)
- [ ] A golden test set: 12 sample stories in `packages/ai/fixtures/` (English, Hindi, Marathi, Hinglish; with and without a year; 1 unsafe; 1 with a prompt-injection attempt). A script `pnpm ai:eval` runs them against real Bedrock and prints a pass/fail table (run manually, **never in CI**)

**Prompt**
```
Implement Phase 6 of PLAN.md: AI Game Master in packages/ai with an AiProvider interface, BedrockProvider
(Converse API, pinned BEDROCK_MODEL_ID, maxTokens 1500, 25s timeout) and MockProvider. Prompts per README §18.3
with PROMPT_VERSION; story injected as delimited data. Implement validateAnalysis with Zod + ALL checks in README §18.2,
one retry with errors fed back, then clean failure. Add POST /items/{id}/analyze (rate limited) and /approve,
and the /base/review UI. Integrate snapshots into the engine queue (seeded isTrueVersion).
Add 12 fixtures and a manual `pnpm ai:eval` script. Unit-test validators with good and bad outputs
(invented year, wrong year, unknown prop, long quote, owner name in quote, voice format without clip, injection).
```

**Exit check:** all validator tests pass · `pnpm ai:eval` against real Bedrock: at least 11/12 fixtures pass, the unsafe one is flagged, and the injection one is ignored · a full game locally uses AI-written questions (still with the mock in e2e).

---

## Phase 7: Voice (P0)

**Tasks**
- [ ] Browser WAV recorder: AudioWorklet → 16 kHz mono PCM → WAV blob (match Wispr's accepted formats from their docs), with a level meter and a 120 s max
- [ ] `POST /transcribe`: `SttProvider` interface → `WisprProvider` (REST with API-key auth; key from Secrets Manager, cached in memory), `TranscribeProvider` fallback, `MockProvider`. 2 attempts on Wispr, then fall back. Return `{ text, language, provider }`
- [ ] Editor: a "🎙 Dictate story" button → record → transcribe → fill the textarea (editable) → "Use this recording as my voice clip" (trimmed to 20 s in the browser)
- [ ] `TtsProvider` → `PollyProvider` (neural, `POLLY_VOICE_ID`) + mock. S3 cache key `tts/{sha256(voice+text)}.mp3`
- [ ] Engine effect `SYNTH_TTS` during SUBMIT: synthesise every host line for the queued questions, filling in `{{owner}}`, `{{answerYear}}` and so on. Store the keys in the `Q#` snapshot
- [ ] TV audio manager: queue host lines, duck the background music, play the voice clip on reveal (and on the Guess the Voice question), and fall back to `speechSynthesis` if an MP3 is missing
- [ ] Lobby music + SFX (tick, drumroll, ding, buzz, whoosh). CC0 sources listed in CREDITS.md

**Prompt**
```
Implement Phase 7 of PLAN.md. Browser AudioWorklet WAV recorder (16kHz mono). SttProvider with WisprProvider
(read README §8; check api-docs.wisprflow.ai request schema and implement the REST API-key flow; key from
Secrets Manager, never in browser), TranscribeProvider fallback, Mock. POST /transcribe with rate limit.
Editor dictation + "use as voice clip". TtsProvider with Polly + S3 hash cache; SYNTH_TTS effect during SUBMIT;
TV audio manager with queue, ducking, reveal clip playback, speechSynthesis fallback. Add SFX hooks.
Tests use mocks only. Tell me exactly which Wispr docs page you followed and any assumption you made.
```

**Exit check:** dictating in English and in Hindi/Marathi on a real phone gives usable text · the host speaks every question on the TV · the reveal plays the owner's real voice · with Wispr disabled, the Transcribe fallback works.

---

## Phase 8: Wow layer (P1)

**Tasks**
- [ ] **Depth photo:** a web worker runs Depth Anything V2 Small (transformers.js, WebGPU with WASM fallback) when the first image is saved → the depth PNG is uploaded as `depthMapKey`. A progress indicator is shown. It's skipped if it takes longer than 20 s
- [ ] `three/DepthPhoto.tsx`: a displaced plane (256×256 segments, displacementScale ≈ 0.3), camera dolly-in + parallax drift during REVEAL, and a Ken Burns fallback
- [ ] `three/Props.tsx`: the catalogue from README §9 (primitive-built or CC0 glTF), spring pop-in + sparkles, kept for the rest of the game in free shelf and floor slots
- [ ] Reactions: phone emoji bar → `react` → floating sprites above the sender's avatar (rate limited)
- [ ] Final podium: avatars on podium blocks, all frames light up, firework particles, "Keepsake ready" QR
- [ ] P2: muffled-voice twist, a Big-mode voice prompt on phones, an "Elders vs Kids" toggle

**Prompt**
```
Implement Phase 8 (P1 items first) of PLAN.md per README §9: depth-map generation in a web worker with
transformers.js Depth Anything V2 Small (WebGPU→WASM fallback, 20s cap, upload PNG), DepthPhoto reveal effect
with Ken Burns fallback, prop catalog with pop-in animation that persists in the room, emoji reactions,
and the final podium with fireworks. Keep fps targets. Provide Playwright screenshots of a reveal and the podium.
```

**Exit check:** the reveal of a photo item makes people go "ooh" (test it on 2 non-team people) · fps still within target with 8 players and 15 props.

---

## Phase 9: Keepsake + rematch polish (P1)

**Tasks**
- [ ] Effect `GENERATE_KEEPSAKE` at FINAL: an async Lambda (or local async job) → Captioner (with a fallback to summaries) → writes `KEEPSAKE#{id}` with a random `shareToken`
- [ ] `/keepsake?id=&t=`: a warm, scrollable page with each story (photo, caption, owner, ▶ voice), the final scores, date and room name. Mobile-first and printable (`@media print`)
- [ ] Rematch: everyone sees "Rematch?" → the host confirms → LOBBY with scores reset and `gameNo++`. Items already played go lower in the picker
- [ ] Exit: leave the room cleanly, and on the TV a "Thanks for playing" screen

**Prompt**
```
Implement Phase 9 of PLAN.md: keepsake generation effect (async, captioner with fallback, shareToken),
the /keepsake page (mobile-first, printable), rematch flow and exit per README §2–§3 and §15. Add e2e: play → final →
keepsake loads with correct entries → rematch → second game starts with zero scores.
```

**Exit check:** the e2e test passes · the keepsake link opens on another phone with no login · a wrong token returns 404.

---

## Phase 10: AWS infrastructure + dev deploy (P0)

**Tasks**
- [ ] `services/adapters/DynamoRepo.ts`: implements `Repo` per README §14 (conditional writes on `version`, GSI1 for room connections, TTL)
- [ ] API Gateway WS broadcaster (`PostToConnection`; on 410 Gone, delete the stale connection)
- [ ] SQS timer: `SCHEDULE_TIMER` → `SendMessage` with `DelaySeconds` (≤ 900) → timer Lambda → `onTimer(phaseId)` (idempotent)
- [ ] Lambda entry points (thin wrappers) for every REST route, WS route and the timer. esbuild bundles, Node 20, ARM64
- [ ] WS Lambda authorizer (checks the Cognito ID token from the query string)
- [ ] CDK stacks exactly as in README §24.2, stage context, least-privilege IAM, log retention, alarms
- [ ] `scripts/write-web-env.ts` (stack outputs → `apps/web/.env.production`), `scripts/smoke.ts`, `scripts/reset-room.ts`
- [ ] `pnpm seed:demo --stage dev`
- [ ] Do the **one-time setup** in README §24.1 by hand. Claude Code should print these commands but **must not run them** without your approval

**Prompt**
```
Implement Phase 10 of PLAN.md. DynamoRepo per README §14 with optimistic concurrency, API Gateway WS broadcaster
(handle 410), SQS delayed timer + idempotent timer Lambda, thin Lambda entrypoints, WS Lambda authorizer,
and the CDK app with stacks from README §24.2 (stage context, least privilege, retention, alarms, RETAIN on data in prod).
Add scripts write-web-env, smoke, reset-room. Run cdk synth and show `cdk diff` for stage=dev.
DO NOT run cdk deploy or any AWS write command. List the exact deploy commands (README §24.3),
resources to be created, IAM permissions, and estimated cost drivers for my approval first.
```

**After you approve:** run the README §24.3 commands yourself (or tell Claude Code "approved, deploy dev").

**Exit check:** the smoke test passes on dev · a full game on the dev URL with 3 real phones on mobile data · CloudWatch logs contain no story text (check by searching for a word from a seeded story).

---

## Phase 11: CI/CD + prod + observability (P1)

**Tasks**
- [ ] `.github/workflows/ci.yml` and `deploy.yml` per README §24.4, using the OIDC role (no AWS keys in GitHub)
- [ ] Prod stage: a separate stack set, `RemovalPolicy.RETAIN`, S3 versioning, PITR on, manual approval gate
- [ ] Release tags `deploy-<stage>-<sha>`; rollback runbook tested once (README §25)
- [ ] Alarms are routed to an SNS email topic
- [ ] Optional: a custom domain + ACM certificate

**Prompt**
```
Implement Phase 11 of PLAN.md: GitHub Actions ci.yml and deploy.yml per README §24.4 using OIDC role assumption,
prod stage with retention/versioning/PITR and a manual approval environment, release tagging, SNS alarm email.
Do not trigger a prod deploy. Show me the workflow files and the IAM trust policy for review.
```

**Exit check:** a PR runs CI green · merging to main deploys dev automatically · a rollback rehearsal on dev worked.

---

## Phase 12: Demo readiness + submission (P0)

**Tasks**
- [ ] `VITE_DEMO_MODE`: a "Start demo night" button that creates a room with the Deshmukh family preloaded (bots auto-answer for absent players with realistic delays and mixed accuracy)
- [ ] One live item is analysed with real Bedrock during the demo, and the rest are pre-analysed
- [ ] The **manual test checklist** (below) is completed
- [ ] Record a 2–3 minute backup demo video
- [ ] Submission: README screenshots/GIF, architecture diagram (README §11), the hackathon's required fields, CREDITS.md complete
- [ ] Cost check: tear down or scale down anything you don't need after judging (`cdk destroy` for dev only, with **explicit approval**, because data stacks are retained)

**Manual test checklist**
- [ ] Android Chrome + iPhone Safari as phones; Chrome on a laptop as the TV; one smart-TV browser if available
- [ ] Audio unlock works on iOS Safari (it needs a tap)
- [ ] Mobile data (4G), not just venue Wi-Fi
- [ ] 2 players (minimum) and 8 players (maximum)
- [ ] Phone locks mid-question, then reconnects
- [ ] Host closes the TV tab, the host role moves to another player, and the TV reopens and resumes
- [ ] Hindi/Marathi dictation and host speech
- [ ] An item with no photo, one with no year, and one with no voice: only the valid formats appear
- [ ] A late answer (after the timer) is rejected
- [ ] The keepsake opens without login; a wrong token gives 404
- [ ] No story text appears in CloudWatch logs

---

## 3. Risks & mitigations

| Risk | Mitigation |
|---|---|
| Bedrock model access not approved in time | Request it on Day 0. `AI_PROVIDER=mock` keeps the whole game working. Try another region or model if needed |
| Wispr API access, format or limits differ from what we assumed | Read their docs before Phase 7. The `TranscribeProvider` fallback is built in |
| Venue Wi-Fi blocks WebSockets | Hotspot from a phone, plus the backup video |
| TV browser can't run WebGPU / is slow | Depth maps are precomputed at upload. The TV only shows a displaced plane. Ken Burns fallback |
| Audio autoplay blocked | Tap-to-start overlay on the TV |
| AI writes an awkward or hurtful bluff | Strict prompt rules + safety flag + **owner approval** + host Skip |
| Race conditions with many simultaneous answers | Conditional writes on `version` + retries. Answers are stored as separate `ANS#` items (no hot overwrite) |
| Scope creep | Follow the priority tags. Phase 8 P2 items are the first to be cut |

---

## 4. Final hand-off format (Claude Code must end every phase with this)

```
Changed:  <files/modules>
Verified: <commands run + results>; not run: <what + why>
Next / Blocked: <one concrete next step or "None">
Rollback: <how to undo, if deploy-related>
```
