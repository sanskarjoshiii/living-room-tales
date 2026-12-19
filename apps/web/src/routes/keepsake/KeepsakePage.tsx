import { useSearchParams } from 'react-router-dom';
import { PlaceholderScreen } from '../../app/PlaceholderScreen.js';

export function KeepsakePage() {
  const [params] = useSearchParams();
  const id = params.get('id') ?? 'demo';

  return (
    <PlaceholderScreen
      badge={`Keepsake · /keepsake?id=${id}`}
      title="Family Game Night Keepsake"
      description="A warm, printable album of every story, photo, video, AI summary caption, and real voice note played during the game—shareable with family via a secret token link."
      phaseNote="Implemented in Phase 8 (async keepsake generation + printable view)."
    />
  );
}
