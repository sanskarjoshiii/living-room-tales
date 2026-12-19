import { useSearchParams } from 'react-router-dom';
import { PlaceholderScreen } from '../../app/PlaceholderScreen.js';

export function BaseEditorPage() {
  const [params] = useSearchParams();
  const itemId = params.get('id');

  return (
    <PlaceholderScreen
      badge={itemId ? `Editor · /base/edit?id=${itemId}` : 'Editor · /base/new'}
      title={itemId ? 'Edit Family Story' : 'Add a Family Story'}
      description="Type or dictate a story with Wispr Flow, attach photos or video, record a 3–20 s voice clip, and enter truth details (year, extra facts, knownBy names)."
      phaseNote="Implemented in Phase 4 (editor + media) and Phase 6 (Wispr dictation)."
    />
  );
}
