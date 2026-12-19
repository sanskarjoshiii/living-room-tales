import { Link } from 'react-router-dom';
import { PlaceholderScreen } from '../../app/PlaceholderScreen.js';
import { APP_ROUTES } from '../../lib/routes.js';

export function BaseListPage() {
  return (
    <PlaceholderScreen
      badge="Story Base · /base"
      title="My Story Base"
      description="Your private collection of family stories, photos, and voice notes with Draft, Needs Review, and Ready status chips."
      phaseNote="Implemented in Phase 4 (CRUD + presigned uploads) and Phase 5 (AI analysis & review)."
    >
      <div className="flex flex-wrap gap-3">
        <Link
          to={APP_ROUTES.baseNew}
          className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-stone-950 hover:bg-amber-400"
        >
          + Add New Story
        </Link>
        <Link
          to={`${APP_ROUTES.baseReview}?id=demo`}
          className="rounded-xl border border-stone-700 px-4 py-2 text-sm font-medium text-stone-200 hover:border-amber-400/50"
        >
          Preview Review Screen
        </Link>
      </div>
    </PlaceholderScreen>
  );
}
