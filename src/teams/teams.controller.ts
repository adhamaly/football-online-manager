import { Controller, Get, Req, Request, UseGuards } from '@nestjs/common';
import { TeamsService } from './teams.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('teams')
export class TeamsController {
  constructor(private readonly teamsService: TeamsService) {}

  @Get('')
  @UseGuards(AuthGuard('jwt'))
  async getTeam(@Request() req) {
    return this.teamsService.getTeamByUserId(req.user.id);
  }
}
