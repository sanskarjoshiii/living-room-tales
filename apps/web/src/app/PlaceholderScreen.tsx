import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { APP_ROUTES } from '../lib/routes.js';

interface PlaceholderScreenProps {
  badge: string;
  title: string;
  description: string;
  phaseNote: string;
  children?: ReactNode;
}

export function PlaceholderScreen({
  badge,
  title,
  description,
  phaseNote,
  children,
}: PlaceholderScreenProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-950 via-stone-900 to-stone-950 text-amber-50">
      <header className="mx-auto flex max-w-4xl items-center justify-between px-6 py-5">
        <Link
          to={APP_ROUTES.landing}
          className="text-lg font-bold tracking-tight text-amber-300 hover:text-amber-200"
        >
          HomeTales
        </Link>
        <nav className="flex flex-wrap items-center gap-3 text-xs text-stone-300">
          {import.meta.env.DEV && (
            <Link
              to={APP_ROUTES.tvSandbox}
              className="rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 font-medium text-amber-200 hover:bg-amber-500/25"
            >
              3D Sandbox
            </Link>
          )}
          <Link to={APP_ROUTES.base} className="hover:text-amber-200">
            Story Base
          </Link>
          <Link to={APP_ROUTES.play} className="hover:text-amber-200">
            Play
          </Link>
          <Link to={APP_ROUTES.tv} className="hover:text-amber-200">
            TV Stage
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-12">
        <div className="rounded-3xl border border-amber-500/20 bg-stone-900/80 p-8 shadow-2xl backdrop-blur">
          <span className="inline-block rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-300">
            {badge}
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-amber-50">{title}</h1>
          <p className="mt-3 text-base leading-relaxed text-stone-300">{description}</p>
          <p className="mt-4 rounded-xl border border-stone-800 bg-stone-950/60 px-4 py-3 text-xs text-stone-400">
            Roadmap: {phaseNote}
          </p>
          {children && <div className="mt-6">{children}</div>}
        </div>
      </main>
    </div>
  );
}
