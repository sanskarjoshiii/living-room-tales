# HomeTales: Build Plan

**README.md is the spec** (rules, data model, protocol, AI contracts, deployment). This file covers the decisions, the order of work, who does what, and how to check each step is done.

- **Team:** 2–3 people. **Time left:** about 31 hours.
- **Priorities:** **P0** = must ship for the demo · **P1** = should ship · **P2** = cut first.
- **Current focus:** Milestone A (repo setup) and Milestone B (3D world with fake players). The later phases are outlined only. Add detail to each one when you start it.

---

## 1. Decisions

| Topic | Decision | Spec |
|---|---|---|
| 3D rendering | Three.js + React Three Fiber + drei on the **WebGL renderer**. WebGPU only for depth inference | README §9, §12 |
| The TV | A non-playing "stage" screen opened by the host's account. The host plays from their own phone | §1, §16 |
| Joining | Guests join with a name and avatar. Signing in is only needed to own a Story Base or to host | §2, §17, §19 |
| Remote players | "Remote mode" on the phone shows the question card and reveal, and plays the host audio and clips | §1, §16 |
| Name formats | Who Said This and Guess the Voice need 3+ players. The guesser's own name is never a button | §3, §5 |
| Host voice | Polly **Kajal**. Host lines are English, Hindi or Hinglish only; stories can be in Marathi | §7, §8 |
| Host speech timing | Synthesised in the background when an item is approved, never during a game | §8 |
| Video | Keepsake page only. Video in the reveal is P2 | §6 |
| Answer writes | Each answer is its own `ANS#` item plus an atomic counter, with no room-version check | §11 |
| Runtimes | Node 24 (local and Lambda), React 19, R3F v9, pnpm 10 | §12 |

### 3D technology: Three.js vs raw WebGPU

These aren't alternatives at the same level. WebGPU is a low-level GPU API. Three.js is a scene library that can draw through WebGL2 or WebGPU.

| | Three.js + R3F (WebGL renderer) | Raw WebGPU |
|---|---|---|
| Smart-TV browsers (Tizen, webOS) | ✅ WebGL2 works | ❌ Not exposed |
| Older iPhones and Android phones | ✅ | ⚠️ Only recent OS versions |
| Effort for this scene (room, avatars, glTF props, camera moves, particles, HTML overlay) | Hours, using drei helpers | Days: loaders, cameras, text and materials all built by hand |
| Performance need (< 150 draw calls, simple materials) | Easily met | Its advantages (compute, low draw-call cost) go unused |
| Ecosystem (drei, react-spring, postprocessing) | Full | None |
| Upgrade path | Three.js `WebGPURenderer` later, mostly a drop-in | – |

**Verdict:** use Three.js + R3F with the default WebGL renderer. Keep WebGPU only where it already pays off: transformers.js depth inference, with a WASM fallback. Don't switch to `WebGPURenderer` during the hackathon. Some drei helpers and the pmndrs postprocessing library are WebGL-only, and smart TVs gain nothing from it.

---

## 2. Ground rules

Copy this section into `CLAUDE.md` if you use an AI coding tool.

- TypeScript strict everywhere. Shared types and Zod schemas live **only** in `packages/shared`.
- `packages/engine` is **pure**: no I/O, no `Date.now()` (time is passed in), no `Math.random()` (use the seeded RNG).
- The server is in charge. Never trust client time, scores or correctness.
- Never send correct answers, `isTrueVersion` or other players' answers to clients before `REVEAL`. Test this.
- AI output is untrusted. Always validate it with Zod plus the checks in README §18.2. The AI never sets the true year or owner.
- Never log story text, transcripts, prompts, model output, tokens or media keys.
- Secrets come only from env or Secrets Manager, never the web bundle. Keep `.env.example` up to date with placeholders.
- Local default is `AI_PROVIDER=mock`, `STT_PROVIDER=mock`. Tests never call real AWS or Wispr.
- Keep changes small and focused. Don't swallow errors silently. Errors return `{ error: { code, message } }`.
- **Done means:** `pnpm typecheck && pnpm lint && pnpm test` pass (plus `pnpm e2e` once it exists, for gameplay changes). One commit per finished task.

---

## 3. Before writing code (in parallel with Milestone A)

- [ ] Read the Winter Hacks rules: deadline, submission format, required tech, any credits.
- [ ] AWS: set a billing alarm and **request Bedrock model access** in the chosen region (approval can be slow, so do this first).
- [ ] Wispr Flow: create an API key and read the **Request Schema** page for accepted audio formats.
- [ ] Polly: check that Kajal (neural) is available in the region.
- [ ] Demo assets: 5 short voice clips and 3–5 old-style photos (your own or CC0).
- [ ] Split the team into tracks: **A** = engine + backend, **B** = 3D TV, **C** = phone UI + Story Base + voice.

---

## 4. Roadmap (31 hours)

| # | Step | Track | Priority | Est. h | Target finish |
|---|---|---|---|---|---|
| A | Repo setup | A | P0 | 1–2 | H2 |
| B | 3D world with fake players | B | P0 | 3–5 | H6 |
| 1 | Shared schemas + pure engine | A | P0 | 4–5 | H7 |
| 2 | Local game loop (server, phones, TV wired up) | A + B + C | P0 | 5–6 | H13 |
| 3 | AWS walking skeleton (deployed, mock content) | A | P0 | 3–4 | H17 |
| 4 | Story Base + login | C | P0 | 3–4 | H17 |
| 5 | AI Game Master | A | P0 | 3–4 | H21 |
| 6 | Voice: Polly host + Wispr dictation | C | P0 | 3–4 | H21 |
| 7 | Wow layer: depth photo, props, reactions, podium | B | P1 | 4–5 | H23 |
| 8 | Keepsake + rematch | C | P1 | 2 | H24 |
| 9 | Demo readiness + submission | all | P0 | 4–5 | H29 |
| – | Buffer and sleep rotation | – | – | ~2 | H31 |

Track B starts Milestone B as soon as Milestone A has pushed the web app (about H1). Track C builds phone screens against fake views until Phase 2 connects them.

**Cut line (check at H17):** if you're behind, cut in this order: Phase 8 → Phase 7 apart from props popping in and the depth photo → Wispr dictation (typed stories only; Polly stays) → CI. The game loop, 3D room, AI questions, host voice and a deployed URL are never cut.

**P2 after the hackathon:** prod stage, `deploy.yml` with OIDC and an approval gate, custom domain, rollback rehearsal (README §24.4, §25).

---

## 5. Milestone A: Repo setup (P0, now)

**Goal:** a clean monorepo that a teammate can clone and run in 5 minutes.

**Tasks**
- [ ] Create the full folder layout from **README §13**. Each workspace package (`packages/*`, `services/*`, `infra`, `e2e`) gets `package.json`, `tsconfig.json`, `src/index.ts` (a placeholder export) and a one-line `README.md` saying what goes there and in which phase.
- [ ] Root tooling: `pnpm-workspace.yaml`, `tsconfig.base.json` (strict, `noUncheckedIndexedAccess`) with project references, ESLint flat config + Prettier, `vitest.config.ts` (projects), `.nvmrc` (24), `.editorconfig`.
- [ ] `apps/web`: Vite + React 19 + TypeScript + Tailwind + React Router, a placeholder page for every route in README §10. Install `three`, `@react-three/fiber`, `@react-three/drei`, `@react-spring/three`, `zustand`.
- [ ] `.env.example` (README §21), `.gitignore` (`.env*` except the example, `node_modules`, `dist`, `.local-media/`, `cdk.out`), `CREDITS.md`, `CLAUDE.md` (from §2).
- [ ] Root scripts: `dev`, `build`, `typecheck`, `lint`, `test`, `format`. Add `e2e`, `seed:demo` and `cdk:*` in the phases that need them, so there are no scripts that don't work yet.

**Not in scope:** Playwright, CDK, AWS SDKs, any game or backend logic.

**Exit check:** a fresh clone runs `pnpm install && pnpm dev` and shows every placeholder route at `localhost:5173` · typecheck, lint and test pass (one trivial test per package is fine) · a teammate can get it running from README §22 alone.

---

## 6. Milestone B: 3D world with fake players (P0, now)

**Goal:** see and feel the living room with 3–4 people in it before any backend exists.

**Where:** `/tv?sandbox=1` (dev builds only). The 3D code goes in `apps/web/src/three/` and the fake data in `three/sandbox/`.

**Key idea:** the scene renders **only** from a `StageView` object (`three/stageView.ts`): players (name, colour, hat, seat, connected, remote), phase, storytellerId, answered player ids, lit frames, props and camera target. In the sandbox, a small Zustand store produces it. In Phase 2, a mapper builds the same shape from the WebSocket state, so nothing in `three/` has to change.

**Tasks**
- [ ] `Stage.tsx`: `<Canvas>` (WebGL renderer, `dpr` capped at 1.5), warm lighting, a `<Suspense>` fallback.
- [ ] Room from simple primitives: walls, floor, rug, sofa, TV cabinet, a lamp (warm point light with a gentle flicker, the **only** shadow caster), a window with fog and slow snowfall, and 8 empty frame slots on the wall.
- [ ] Avatars: capsule, simple face, player colour, 1 of 6 hats. A seat layout for 2–8 (tune it for 3–4). Idle sway, **bounce** on answer, **glow** for the storyteller, **greyed out** when disconnected, a 📱 badge when remote.
- [ ] Camera rig: named targets `overview`, `sofa`, `frame:{i}`, `window`, `podium`, with eased 1.2 s moves (drei `CameraControls`).
- [ ] Fake players: Aaji, Baba, Aai, Rohan (the demo family), each with a different colour and hat. Rohan is remote.
- [ ] Debug panel (an HTML overlay):
  - Add or remove a player (2–8)
  - Make a player answer
  - Set the storyteller
  - Toggle a player's connection
  - Light frame *i* with a placeholder photo
  - Pop in a prop (`old_tv`, `tea_cup`, `cricket_bat`, with a spring and sparkles)
  - Move the camera to a named target
  - **Play fake question:** runs intro → answering → reveal → leaderboard on timers
- [ ] An FPS counter (drei `<Stats>`), dev only.

**Not in scope:** the HUD, audio, the depth photo, real prop models, networking.

**Exit check:** 60 fps on the dev laptop with 4 players and 3 props · every debug button causes a visible change · "Play fake question" runs from start to finish · a non-developer says it feels warm and cosy.

---

## 7. Later phases (outline; add detail when you start each one)

### Phase 1: Shared schemas + pure engine (P0)
- `packages/shared`: Zod schemas for items, analysis, room, player, question, answer, every WS message and REST type, plus the constants (timers, limits, prop catalogue, room-code alphabet).
- `packages/engine`: `rng`, `scoring`, `pickFormat` (including the 3-player rule), `reduce(state, action, now) → { state, effects }` for every phase and action in README §15 (bots, away players, host migration, skipped questions, rematch, end), and `toClientView`.
- Tests: every transition. Scoring edge cases: year off by 0/1/10/15, speed bonus at 0 s and full time, Great Story at 29/30/70/71%. Leak tests. A seeded full 3-round game with 4 players.
- **Exit:** engine coverage ≥ 90% · the seeded full game passes · no non-REVEAL view contains an answer or `isTrueVersion`.

### Phase 2: Local game loop (P0)
- `services/adapters`: `Repo` interface + `InMemoryRepo`, plus `Timer` and `Broadcaster`. `services/realtime`: transport-agnostic handlers (load → reduce → save → run effects), with the answer path from README §11.
- `services/local-server`: express + `ws` using the same handlers, `setTimeout` timers, `?devUser=` auth (only when `STAGE=local`), guest tokens, and mock READY items for each user.
- Web: WS client (reconnect, ping, version check, clock-drift correction). `/play`: guest join, remote toggle, lobby, picker, all 4 answer UIs, "your story", leaderboard, final, rematch, and remote mode. `/tv`: swap the sandbox store for the live `StageView` mapper, add the HUD (QR + code, timer ring, question card, answered markers, reveal, leaderboard) and the tap-to-start-audio overlay.
- Playwright: 1 TV + 3 phones play a full game, including a reconnect.
- **Exit:** a full game on a laptop and 2 real phones on the same LAN · e2e passes · reopening a phone tab restores its state.

### Phase 3: AWS walking skeleton (P0)
- `DynamoRepo` (README §14), the WS broadcaster (delete the connection on 410), SQS delayed timers, a Lambda authorizer (Cognito or guest token), and thin Lambda entry points.
- CDK `DataStack`, `AuthStack`, `RealtimeStack`, `WebStack`, and a minimal `ApiStack` (rooms + guest). Host sign-in through the Cognito Hosted UI.
- `scripts/write-web-env.ts` and `scripts/smoke.ts`. **A human approves the `cdk diff` before any deploy.**
- **Exit:** a full game with mock content on the dev URL, with 3 phones on mobile data · the smoke test passes.

### Phase 4: Story Base + login (P0)
- REST: `/me`, `/items` CRUD, `/media/upload-url` (presigned POST), `/media/view-urls` (owner only). Locally, a fake S3 that stores files on disk.
- `/base` list, editor (media limits, HEIC → JPEG, voice clip 3–20 s with `voiceClipMs`, truth fields including `knownBy` names), status chips. Deleting an item deletes its media.
- Authorisation tests: user B can't touch user A's items.
- **Exit:** create, edit and delete items with a photo and a voice clip, both locally and on dev · the submit picker lists real READY items (use a temporary "mark ready" button until Phase 5).

### Phase 5: AI Game Master (P0)
- `AiProvider`: `BedrockProvider` (Converse API, pinned model, 25 s timeout) and `MockProvider`. Prompts per README §18.3, `validateAnalysis` per §18.2, with one retry that includes the errors.
- `POST /items/{id}/analyze` (rate-limited) and `/approve`, plus the `/base/review` cards. Snapshot the content into `Q#`, with a seeded `isTrueVersion`.
- 8 fixtures (English, Hindi, Marathi, Hinglish, with and without a year, 1 unsafe, 1 injection attempt) and a manual `pnpm ai:eval` that **never runs in CI**.
- **Exit:** validator tests pass · `ai:eval` on real Bedrock passes at least 7/8, flags the unsafe story and ignores the injection · a local game uses AI-written questions.

### Phase 6: Voice (P0)
- On approval, a `tts` job (Polly Kajal, S3 hash cache) writes `ttsKeys`. A TV audio manager queues lines, ducks the music, plays clips and falls back to `speechSynthesis`. Remote phones play the same audio.
- Browser WAV recorder (in a format Wispr accepts) → `POST /transcribe` (Wispr, falling back to Transcribe) → "Dictate story" button and "Use as my voice clip".
- CC0 SFX and lobby music, credited in `CREDITS.md`.
- **Exit:** the host speaks every question · the reveal plays the owner's real voice · English and Hindi/Marathi dictation work on a real phone · with Wispr disabled, the Transcribe fallback works.

### Phase 7: Wow layer (P1)
- Depth worker (Depth Anything V2 Small, WebGPU → WASM, 20 s cap) + `DepthPhoto` reveal with a Ken Burns fallback.
- The full prop catalogue (primitives or CC0) staying in the room for the rest of the game. Emoji reactions. The final podium with fireworks and the Keepsake QR.
- P2: muffled-voice twist, video in the reveal, "Elders vs Kids".
- **Exit:** 2 non-team people go "ooh" at a photo reveal · fps stays on target with 8 players and 15 props.

### Phase 8: Keepsake + rematch (P1)
- A `GENERATE_KEEPSAKE` background job (captions, falling back to summaries) writes `KEEPSAKE#` with a `shareToken`. The `/keepsake` page shows photos, videos, captions, voices and scores, and can be printed.
- Rematch and end flows. e2e: final → keepsake → rematch starts with zero scores.
- **Exit:** the link opens with no login · a wrong token returns 404.

### Phase 9: Demo readiness + submission (P0)
- Demo mode: a "Start demo night" button with the Deshmukh family and bots. One item is analysed live on Bedrock; the rest are pre-analysed.
- `ci.yml` (typecheck, lint, test, e2e in mock mode, `cdk synth`) is P1.
- Work through the manual checklist (§8), record a 2–3 minute backup video, and prepare the submission (screenshots, architecture diagram, `CREDITS.md`).
- After judging: scale down or tear down dev, only with explicit approval.

---

## 8. Manual test checklist (Phase 9)

- [ ] Android Chrome + iPhone Safari as phones, Chrome on a laptop as the TV, plus a smart-TV browser if one is available
- [ ] Audio unlocks on iOS Safari and on the TV (both need one tap)
- [ ] Mobile data (4G), not just venue Wi-Fi
- [ ] 2 players (no name formats appear) and 6–8 players
- [ ] A guest join, a signed-in join, and a remote player hearing the host on their phone
- [ ] A phone locks mid-question and then reconnects; after 2 minutes away, that player is skipped
- [ ] The TV tab closes and reopens and the game resumes; host migration works
- [ ] Items with no photo, no year or no voice: only valid formats appear
- [ ] A late answer is rejected
- [ ] The keepsake opens without login; a wrong token gives 404
- [ ] No story text appears in CloudWatch logs

---

## 9. Risks & mitigations

| Risk | Mitigation |
|---|---|
| Bedrock access not approved in time | Request it now. `AI_PROVIDER=mock` keeps the whole game working. Try another region or model |
| Wispr formats or limits differ from what we assumed | Read their docs before Phase 6. The Transcribe fallback is built in. Typed stories always work |
| The 31-hour deadline slips | Deploy early (Phase 3). Follow the cut line at H17 |
| Venue Wi-Fi blocks WebSockets | Phone hotspot, plus the backup video |
| TV browser is slow | WebGL renderer, `dpr` cap, one shadow light. Depth maps are precomputed. Ken Burns fallback |
| Audio autoplay is blocked | Tap-to-start overlay on the TV and on remote phones |
| AI writes an awkward or hurtful bluff | Strict prompt rules + safety flag + **owner approval** + host Skip |
| Many answers arrive at once | Separate `ANS#` writes + atomic counter + conditional phase advance (README §11) |
