import { Position } from '@prisma/client';

export const PLAYERS_SEED = [
  // Goalkeepers (20)
  ...Array.from({ length: 20 }).map((_, i) => ({
    name: `Goalkeeper ${i + 1}`,
    position: Position.GOALKEEPER,
  })),

  // Defenders (40)
  ...Array.from({ length: 40 }).map((_, i) => ({
    name: `Defender ${i + 1}`,
    position: Position.DEFENDER,
  })),

  // Midfielders (40)
  ...Array.from({ length: 40 }).map((_, i) => ({
    name: `Midfielder ${i + 1}`,
    position: Position.MIDFIELDER,
  })),

  // Attackers (30)
  ...Array.from({ length: 30 }).map((_, i) => ({
    name: `Attacker ${i + 1}`,
    position: Position.ATTACKER,
  })),
];
