import { Position } from '@prisma/client';

export const POSITIONS_SETUP: Record<Position, number> = {
  GOALKEEPER: 3,
  DEFENDER: 6,
  MIDFIELDER: 6,
  ATTACKER: 5,
};
