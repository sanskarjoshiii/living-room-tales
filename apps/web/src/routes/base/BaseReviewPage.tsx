import { useSearchParams } from 'react-router-dom';
import { PlaceholderScreen } from '../../app/PlaceholderScreen.js';

export function BaseReviewPage() {
  const [params] = useSearchParams();
  const itemId = params.get('id') ?? 'demo';

  return (
    <PlaceholderScreen
      badge={`Review · /base/review?id=${itemId}`}
      title="Review AI Game Master Drafts"
      description="Inspect the AI-generated True or Bluff statements, Guess the Year prompt, Who Said This quote, and host lines. Approve, edit, or reject each format before it can enter a game."
      phaseNote="Implemented in Phase 5 (AI Game Master) and Phase 6 (background Polly TTS synthesis on approval)."
    />
  );
}
