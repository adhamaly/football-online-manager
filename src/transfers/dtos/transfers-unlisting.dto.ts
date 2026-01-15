import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class TransfersUnListingDto {
  @IsString()
  playerId: string;

  @IsString()
  teamId: string;
}
