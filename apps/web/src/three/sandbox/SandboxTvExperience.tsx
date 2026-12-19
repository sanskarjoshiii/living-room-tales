import { Stage } from '../Stage.js';
import { useSandboxStore } from './sandboxStore.js';
import { SandboxPanel } from './SandboxPanel.js';

export function SandboxTvExperience() {
  const view = useSandboxStore();

  return (
    <div className="relative h-screen w-screen overflow-hidden">
      <Stage view={view} showStats={view.showStats} />
      <SandboxPanel />
    </div>
  );
}
