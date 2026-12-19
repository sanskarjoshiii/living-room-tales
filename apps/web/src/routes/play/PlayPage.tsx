import { useSearchParams } from 'react-router-dom';
import { PlaceholderScreen } from '../../app/PlaceholderScreen.js';

export function PlayPage() {
  const [params] = useSearchParams();
  const code = params.get('code');

  return (
    <PlaceholderScreen
      badge={code ? `Phone Controller · Room ${code}` : 'Phone Controller · /play'}
      title="Join & Play from Your Phone"
      description="Large 56px+ touch targets, Big Mode toggle, guest join with colour & hat avatar picker, remote mode audio/cards, and answer controls for all 4 question formats."
      phaseNote="Implemented in Phase 2 (local game loop + WebSocket state sync)."
    />
  );
}
