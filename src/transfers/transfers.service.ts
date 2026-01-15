import {
  BadRequestException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { TransfersSearchDto } from './dtos/transfers-search.dto';
import { TransfersListingDto } from './dtos/transfers-listing.dto';
import { TransfersUnListingDto } from './dtos/transfers-unlisting.dto';

@Injectable()
export class TransfersService {
  private readonly logger = new Logger(TransfersService.name);

  constructor(private prisma: PrismaService) {}

  async listPlayer(
    userId: string,
    { playerId, price, teamId }: TransfersListingDto,
  ) {
    const teamPlayer = await this.prisma.teamPlayer.findFirst({
      where: {
        playerId,
        teamId,
      },
    });
    if (!teamPlayer)
      throw new UnauthorizedException('Team player not in you team');

    return this.prisma.transferMarket.create({
      data: {
        teamPlayerId: teamPlayer.id,
        askingPrice: Number(price),
      },
    });
  }

  async unListPlayer(
    userId: string,
    { playerId, teamId }: TransfersUnListingDto,
  ) {
    const teamPlayer = await this.prisma.teamPlayer.findFirst({
      where: {
        playerId,
        teamId,
      },
    });
    if (!teamPlayer)
      throw new UnauthorizedException('Team player not in you team');

    return this.prisma.transferMarket.update({
      where: { teamPlayerId: teamPlayer.id },
      data: {
        isActive: false,
      },
    });
  }

  async search(
    userId: string,
    { playerName, price, teamName }: TransfersSearchDto,
  ) {
    return this.prisma.transferMarket.findMany({
      where: {
        isActive: true,
        ...(price && { askingPrice: Number(price) }),
        ...(playerName && {
          teamPlayer: {
            player: { name: { contains: playerName } },
          },
        }),
        ...(teamName && {
          teamPlayer: {
            team: { name: { contains: teamName } },
          },
        }),
      },
      include: {
        teamPlayer: { include: { player: true, team: true } },
      },
    });
  }

  async buyPlayer(buyerTeamId: string, playerId: string, teamId: string) {
    await this.prisma.$transaction(async (tx) => {
      const sellerTeamPlayerListing = await tx.transferMarket.findFirst({
        where: { teamPlayer: { playerId: playerId, teamId: teamId } },
        include: { teamPlayer: true },
      });

      if (sellerTeamPlayerListing.teamPlayer.teamId === buyerTeamId) {
        throw new BadRequestException('Cannot buy your own player');
      }

      const [buyerTeam, sellerTeam] = await Promise.all([
        tx.team.findUnique({ where: { id: buyerTeamId } }),
        tx.team.findUnique({
          where: { id: sellerTeamPlayerListing.teamPlayer.teamId },
        }),
      ]);

      if (!buyerTeam || !sellerTeam) {
        throw new BadRequestException('Invalid team');
      }

      const price = Math.floor(sellerTeamPlayerListing.askingPrice * 0.95);

      if (buyerTeam.budget < price) {
        throw new BadRequestException('Price greater than your budget');
      }

      const [buyerTeamPlayersCount, sellerTeamPlayersCount] = await Promise.all(
        [
          tx.teamPlayer.count({ where: { teamId: buyerTeamId } }),
          tx.teamPlayer.count({
            where: { teamId: sellerTeamPlayerListing.teamPlayer.teamId },
          }),
        ],
      );

      if (buyerTeamPlayersCount >= 25) {
        throw new BadRequestException('Buyer team already has 25 players');
      }

      if (sellerTeamPlayersCount <= 15) {
        throw new BadRequestException(
          'Seller team must have at least 15 players',
        );
      }

      // update ownership
      await tx.teamPlayer.update({
        where: { id: sellerTeamPlayerListing.teamPlayerId },
        data: { teamId: buyerTeamId },
      });

      // update budgets
      await tx.team.update({
        where: { id: buyerTeamId },
        data: { budget: { decrement: price } },
      });

      await tx.team.update({
        where: { id: sellerTeamPlayerListing.teamPlayer.teamId },
        data: { budget: { increment: price } },
      });

      // transfer record
      await tx.transfer.create({
        data: {
          playerId: sellerTeamPlayerListing.teamPlayer.playerId,
          fromTeamId: sellerTeamPlayerListing.teamPlayer.teamId,
          toTeamId: buyerTeamId,
          askingPrice: sellerTeamPlayerListing.askingPrice,
          paidPrice: price,
        },
      });

      await tx.transferMarket.update({
        where: { id: sellerTeamPlayerListing.id },
        data: { isActive: false },
      });
    });
  }
}
