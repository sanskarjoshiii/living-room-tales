import { useMemo } from 'react';
import type { StagePlayer } from '../stageView.js';
import { computeSeatLayout } from '../room/layout.js';
import { SeatedHuman } from './SeatedHuman.js';

interface AvatarsProps {
  players: StagePlayer[];
  storytellerId: string | null;
  answeredPlayerIds: string[];
  answerPulseByPlayer: Record<string, number>;
}

export function Avatars({
  players,
  storytellerId,
  answeredPlayerIds,
  answerPulseByPlayer,
}: AvatarsProps) {
  const seats = useMemo(() => computeSeatLayout(players.length), [players.length]);
  const answeredSet = useMemo(() => new Set(answeredPlayerIds), [answeredPlayerIds]);

  return (
    <group>
      {players.map((player, index) => {
        const seat = seats[index];
        if (!seat) return null;
        return (
          <SeatedHuman
            key={player.id}
            player={player}
            seat={seat}
            seatIndex={index}
            isStoryteller={player.id === storytellerId}
            hasAnswered={answeredSet.has(player.id)}
            answerPulse={answerPulseByPlayer[player.id] ?? 0}
          />
        );
      })}
    </group>
  );
}
