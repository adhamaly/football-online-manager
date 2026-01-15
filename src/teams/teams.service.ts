import { Injectable, Logger } from '@nestjs/common';
import { Position } from '@prisma/client';
import { POSITIONS_SETUP } from 'src/common/constant/positions';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class TeamsService {
  private readonly logger = new Logger(TeamsService.name);

  constructor(private prisma: PrismaService) {}

  async getTeamByUserId(userId: string) {
    return await this.prisma.team.findFirst({
      where: {
        userId,
      },
      include: {
        players: { include: { player: true } },
      },
    });
  }

  async createInitialTeam(userId: string) {
    try {
      await this.prisma.$transaction(async (tx) => {
        const existingTeam = await tx.team.findUnique({
          where: { userId },
        });

        if (existingTeam) {
          this.logger.warn(`Team already exists for user ${userId}`);
          return;
        }

        const totalPlayersNeeded = Object.values(POSITIONS_SETUP).reduce(
          (a, b) => a + b,
          0,
        );

        const availablePlayers = await tx.player.count({
          where: { teamPlayers: { none: {} } },
        });

        if (availablePlayers < totalPlayersNeeded) {
          throw new Error('Insufficient unassigned players to create team');
        }

        const team = await tx.team.create({
          data: {
            userId,
            name: `Team-${userId.slice(0, 5)}`,
            budget: 5000000,
          },
        });

        const teamPlayers = [];

        for (const [position, count] of Object.entries(POSITIONS_SETUP)) {
          const players = await tx.player.findMany({
            where: {
              position: position as Position,
              teamPlayers: { none: {} },
            },
            take: count,
            orderBy: { createdAt: 'asc' },
          });

          if (players.length < count) {
            throw new Error(`Not enough players for position ${position}`);
          }

          teamPlayers.push(...players);
        }

        for (const player of teamPlayers) {
          await tx.teamPlayer.create({
            data: {
              teamId: team.id,
              playerId: player.id,
            },
          });
        }
      });
    } catch (err) {
      this.logger.error(err);
    }
  }
}
