import { Link } from 'react-router-dom';
import { APP_ROUTES } from '../../lib/routes.js';

export function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-950 via-amber-950/20 to-stone-950 text-amber-50">
      <div className="mx-auto max-w-4xl px-6 py-14">
        <div className="text-center">
          <span className="inline-block rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-amber-300">
            Family Story Game Night
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-amber-100 sm:text-5xl">
            HomeTales
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-stone-300 sm:text-lg">
            Turn your family&apos;s real memories into a cosy 3D living-room game night. Even
            Grandma can play, and her stories are never lost.
          </p>
        </div>

        {import.meta.env.DEV && (
          <div className="mt-8 rounded-2xl border border-amber-400/40 bg-amber-500/10 p-5 text-center shadow-lg">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
              Milestone B — Developer Preview
            </p>
            <p className="mt-1 text-sm text-amber-100/90">
              Explore the cosy 3D living room with the Deshmukh family avatars, camera rig, lighting
              frames, and prop pop-ins.
            </p>
            <Link
              to={APP_ROUTES.tvSandbox}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-stone-950 shadow transition hover:bg-amber-300"
            >
              Open 3D Living Room Sandbox →
            </Link>
          </div>
        )}

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <Link
            to={APP_ROUTES.tv}
            className="group rounded-2xl border border-stone-800 bg-stone-900/80 p-6 transition hover:border-amber-500/40 hover:bg-stone-900"
          >
            <div className="text-2xl">📺</div>
            <h2 className="mt-3 text-lg font-bold text-amber-100 group-hover:text-amber-300">
              Host a game
            </h2>
            <p className="mt-1 text-sm text-stone-400">
              Open the 3D living room stage on your TV or laptop.
            </p>
          </Link>

          <Link
            to={APP_ROUTES.play}
            className="group rounded-2xl border border-stone-800 bg-stone-900/80 p-6 transition hover:border-amber-500/40 hover:bg-stone-900"
          >
            <div className="text-2xl">📱</div>
            <h2 className="mt-3 text-lg font-bold text-amber-100 group-hover:text-amber-300">
              Join a game
            </h2>
            <p className="mt-1 text-sm text-stone-400">
              Enter a 6-letter room code on your phone—no account needed.
            </p>
          </Link>

          <Link
            to={APP_ROUTES.base}
            className="group rounded-2xl border border-stone-800 bg-stone-900/80 p-6 transition hover:border-amber-500/40 hover:bg-stone-900"
          >
            <div className="text-2xl">📖</div>
            <h2 className="mt-3 text-lg font-bold text-amber-100 group-hover:text-amber-300">
              My Story Base
            </h2>
            <p className="mt-1 text-sm text-stone-400">
              Add family stories, photos, and voice clips before game night.
            </p>
          </Link>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4 text-xs text-stone-400">
          <Link to={APP_ROUTES.login} className="hover:text-amber-300">
            Sign in (/login)
          </Link>
          <span>·</span>
          <Link to={APP_ROUTES.baseNew} className="hover:text-amber-300">
            New Story (/base/new)
          </Link>
          <span>·</span>
          <Link to={`${APP_ROUTES.baseEdit}?id=demo`} className="hover:text-amber-300">
            Edit Story (/base/edit)
          </Link>
          <span>·</span>
          <Link to={`${APP_ROUTES.baseReview}?id=demo`} className="hover:text-amber-300">
            Review AI Drafts (/base/review)
          </Link>
          <span>·</span>
          <Link to={`${APP_ROUTES.keepsake}?id=demo`} className="hover:text-amber-300">
            Keepsake (/keepsake)
          </Link>
        </div>
      </div>
    </div>
  );
}
