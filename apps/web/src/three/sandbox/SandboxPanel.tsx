import { useState } from 'react';
import { Link } from 'react-router-dom';
import { APP_ROUTES } from '../../lib/routes.js';
import type { CameraTarget, SandboxPropId, StageFrame } from '../stageView.js';
import { useSandboxStore } from './sandboxStore.js';

const CAMERA_PRESETS: ReadonlyArray<{ label: string; target: CameraTarget }> = [
  { label: 'Overview', target: 'overview' },
  { label: 'Sofa', target: 'sofa' },
  { label: 'Window', target: 'window' },
  { label: 'Podium', target: 'podium' },
  { label: 'Fireplace', target: 'fireplace' },
  { label: 'Tree', target: 'tree' },
];

const QUICK_PROPS: ReadonlyArray<{ id: SandboxPropId; label: string }> = [
  { id: 'old_tv', label: '📺 old_tv' },
  { id: 'tea_cup', label: '☕ tea_cup' },
  { id: 'cricket_bat', label: '🏏 cricket_bat' },
  { id: 'radio', label: '📻 radio' },
  { id: 'cake', label: '🎂 cake' },
];

export function SandboxPanel() {
  const [collapsed, setCollapsed] = useState(false);
  const [focusOnFrameLit, setFocusOnFrameLit] = useState(true);

  const state = useSandboxStore();

  return (
    <>
      {/* Top center live status pill */}
      <div className="pointer-events-none fixed inset-x-0 top-3 z-20 flex justify-center px-4">
        <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-amber-400/30 bg-stone-950/85 px-4 py-1.5 text-xs shadow-xl backdrop-blur">
          <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 font-bold uppercase tracking-wider text-amber-300">
            {state.phase}
          </span>
          <span className="max-w-md truncate font-medium text-amber-50">{state.headline}</span>
          <Link
            to={APP_ROUTES.landing}
            className="ml-1 text-stone-400 underline-offset-2 hover:text-amber-300 hover:underline"
          >
            Exit
          </Link>
        </div>
      </div>

      {/* Right-side collapsible Sandbox Debug Panel */}
      <aside className="fixed right-3 top-14 z-30 w-80 max-w-[calc(100vw-1.5rem)] rounded-2xl border border-amber-500/25 bg-stone-950/90 text-xs text-amber-50 shadow-2xl backdrop-blur-md">
        <div className="flex items-center justify-between border-b border-stone-800 px-3.5 py-2.5">
          <div>
            <p className="font-bold text-amber-300">3D Living Room Sandbox</p>
            <p className="text-[11px] text-stone-400">
              {state.players.length} players · {state.props.length} props
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={state.toggleStats}
              className="rounded-lg border border-stone-700 px-2 py-1 text-[11px] text-stone-300 hover:border-amber-400/50"
              title="Toggle FPS counter"
            >
              FPS
            </button>
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="rounded-lg border border-stone-700 px-2 py-1 text-[11px] text-stone-300 hover:border-amber-400/50"
            >
              {collapsed ? 'Expand' : 'Hide'}
            </button>
          </div>
        </div>

        {!collapsed && (
          <div className="max-h-[calc(100vh-7.5rem)] space-y-3.5 overflow-y-auto p-3.5">
            {/* Play Fake Question Sequence */}
            <div className="flex gap-2">
              <button
                type="button"
                disabled={state.isSimulatingQuestion}
                onClick={state.playFakeQuestion}
                className="flex-1 rounded-xl bg-amber-400 px-3 py-2 font-bold text-stone-950 shadow transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {state.isSimulatingQuestion ? 'Playing question…' : '▶ Play Fake Question'}
              </button>
              <button
                type="button"
                onClick={state.resetSandbox}
                className="rounded-xl border border-stone-700 px-2.5 py-2 font-medium text-stone-300 hover:border-amber-400/50"
              >
                Reset
              </button>
            </div>

            {/* Players Section */}
            <section>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="font-semibold uppercase tracking-wider text-stone-400">
                  Players ({state.players.length}/8)
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    disabled={state.players.length <= 2}
                    onClick={state.removePlayer}
                    className="rounded-md border border-stone-700 px-2 py-0.5 font-bold hover:border-amber-400/50 disabled:opacity-40"
                  >
                    − Remove
                  </button>
                  <button
                    type="button"
                    disabled={state.players.length >= 8}
                    onClick={state.addPlayer}
                    className="rounded-md border border-stone-700 px-2 py-0.5 font-bold hover:border-amber-400/50 disabled:opacity-40"
                  >
                    + Add
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                {state.players.map((p) => {
                  const isTeller = state.storytellerId === p.id;
                  return (
                    <div
                      key={p.id}
                      className="flex items-center justify-between rounded-xl border border-stone-800 bg-stone-900/80 px-2.5 py-1.5"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="inline-block h-3 w-3 rounded-full"
                          style={{ backgroundColor: p.connected ? p.color : '#6b7280' }}
                        />
                        <div>
                          <div className="font-semibold text-amber-100">
                            {p.displayName}{' '}
                            <span className="text-[10px] font-normal text-stone-400">
                              ({p.score} pts)
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => state.cycleHat(p.id)}
                            className="text-[10px] text-amber-300/80 hover:underline"
                          >
                            hat: {p.hat}
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => state.triggerAnswer(p.id)}
                          disabled={!p.connected}
                          title="Make player answer (bounce)"
                          className="rounded-md bg-emerald-500/20 px-1.5 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/35 disabled:opacity-35"
                        >
                          Ans
                        </button>
                        <button
                          type="button"
                          onClick={() => state.setStoryteller(p.id)}
                          title="Toggle Storyteller glow"
                          className={`rounded-md px-1.5 py-1 text-[11px] font-semibold ${
                            isTeller
                              ? 'bg-amber-400 text-stone-950'
                              : 'bg-stone-800 text-amber-200 hover:bg-stone-700'
                          }`}
                        >
                          ✨
                        </button>
                        <button
                          type="button"
                          onClick={() => state.toggleRemote(p.id)}
                          title="Toggle Remote 📱 badge"
                          className={`rounded-md px-1.5 py-1 text-[11px] ${
                            p.remote ? 'bg-indigo-500/35 text-indigo-200' : 'bg-stone-800 opacity-50'
                          }`}
                        >
                          📱
                        </button>
                        <button
                          type="button"
                          onClick={() => state.toggleConnection(p.id)}
                          title="Toggle online/offline"
                          className={`rounded-md px-1.5 py-1 text-[10px] font-bold ${
                            p.connected
                              ? 'bg-stone-800 text-emerald-300'
                              : 'bg-rose-500/30 text-rose-200'
                          }`}
                        >
                          {p.connected ? 'ON' : 'OFF'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              {state.answeredPlayerIds.length > 0 && (
                <button
                  type="button"
                  onClick={state.clearAnswers}
                  className="mt-1.5 text-[11px] text-stone-400 hover:text-amber-300"
                >
                  Clear ✓ answer badges
                </button>
              )}
            </section>

            {/* Camera Rig Presets */}
            <section>
              <p className="mb-1.5 font-semibold uppercase tracking-wider text-stone-400">
                Camera Rig ({state.cameraTarget})
              </p>
              <div className="grid grid-cols-4 gap-1.5">
                {CAMERA_PRESETS.map((preset) => (
                  <button
                    key={preset.target}
                    type="button"
                    onClick={() => state.setCameraTarget(preset.target)}
                    className={`rounded-lg border px-2 py-1.5 font-medium transition ${
                      state.cameraTarget === preset.target
                        ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                        : 'border-stone-800 bg-stone-900 text-stone-300 hover:border-amber-500/40'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Wall Photo Frames 1..8 */}
            <section>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="font-semibold uppercase tracking-wider text-stone-400">
                  Wall Photo Frames
                </span>
                <label className="flex items-center gap-1 text-[11px] text-stone-400">
                  <input
                    type="checkbox"
                    checked={focusOnFrameLit}
                    onChange={(e) => setFocusOnFrameLit(e.target.checked)}
                    className="accent-amber-400"
                  />
                  Zoom on light
                </label>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {state.frames.map((f) => (
                  <button
                    key={f.index}
                    type="button"
                    onClick={() =>
                      state.toggleFrame(f.index as StageFrame['index'], focusOnFrameLit)
                    }
                    title={f.title}
                    className={`rounded-lg border px-2 py-1.5 font-semibold transition ${
                      f.lit
                        ? 'border-amber-400 bg-amber-400/25 text-amber-200'
                        : 'border-stone-800 bg-stone-900 text-stone-400 hover:border-amber-500/40'
                    }`}
                  >
                    #{f.index + 1} {f.lit ? '☀' : '○'}
                  </button>
                ))}
              </div>
            </section>

            {/* Memory Props Pop-in */}
            <section>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="font-semibold uppercase tracking-wider text-stone-400">
                  Pop in Memory Prop
                </span>
                {state.props.length > 0 && (
                  <button
                    type="button"
                    onClick={state.clearProps}
                    className="text-[11px] text-stone-400 hover:text-amber-300"
                  >
                    Clear ({state.props.length})
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_PROPS.map((prop) => (
                  <button
                    key={prop.id}
                    type="button"
                    onClick={() => state.spawnProp(prop.id)}
                    className="rounded-lg border border-stone-800 bg-stone-900 px-2.5 py-1.5 font-medium text-amber-100 hover:border-amber-400/60 hover:bg-stone-800"
                  >
                    {prop.label}
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}
      </aside>
    </>
  );
}
