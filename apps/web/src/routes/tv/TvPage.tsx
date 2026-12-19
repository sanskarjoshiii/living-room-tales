import { lazy, Suspense } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PlaceholderScreen } from '../../app/PlaceholderScreen.js';
import { APP_ROUTES } from '../../lib/routes.js';

const SandboxTvExperience = lazy(() =>
  import('../../three/sandbox/SandboxTvExperience.js').then((m) => ({
    default: m.SandboxTvExperience,
  })),
);

export function TvPage() {
  const [params] = useSearchParams();
  const isSandbox = import.meta.env.DEV && params.get('sandbox') === '1';
  const code = params.get('code');

  if (isSandbox) {
    return (
      <Suspense
        fallback={
          <div className="flex h-screen w-screen items-center justify-center bg-stone-950 text-sm font-medium text-amber-200">
            Loading 3D living room…
          </div>
        }
      >
        <SandboxTvExperience />
      </Suspense>
    );
  }

  return (
    <PlaceholderScreen
      badge={code ? `TV Stage · Room ${code}` : 'TV Stage · /tv'}
      title="HomeTales 3D TV Stage"
      description="The shared 3D living-room stage opened by the host on a TV or laptop. Live room creation, QR codes, and WebSocket state sync connect here in Phase 2."
      phaseNote="Phase 2 swaps the sandbox store for the live WebSocket StageView mapper and adds the HTML HUD."
    >
      {import.meta.env.DEV && (
        <Link
          to={APP_ROUTES.tvSandbox}
          className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-stone-950 shadow hover:bg-amber-300"
        >
          Launch 3D Sandbox (/tv?sandbox=1) →
        </Link>
      )}
    </PlaceholderScreen>
  );
}
