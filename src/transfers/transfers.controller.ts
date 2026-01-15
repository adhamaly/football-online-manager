import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { TransfersService } from './transfers.service';
import { AuthGuard } from '@nestjs/passport';
import { TransfersListingDto } from './dtos/transfers-listing.dto';
import { TransfersSearchDto } from './dtos/transfers-search.dto';

@Controller('transfers')
export class TransfersController {
  constructor(private readonly transfersService: TransfersService) {}

  @Post('listing')
  @UseGuards(AuthGuard('jwt'))
  async listPlayer(
    @Request() req,
    @Body() transfersListingDto: TransfersListingDto,
  ) {
    return this.transfersService.listPlayer(req.user.id, transfersListingDto);
  }

  @Get('listing')
  @UseGuards(AuthGuard('jwt'))
  async search(
    @Request() req,
    @Query() transfersSearchDto: TransfersSearchDto,
  ) {
    return this.transfersService.search(req.user.id, transfersSearchDto);
  }
}
