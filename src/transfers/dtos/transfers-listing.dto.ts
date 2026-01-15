import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class TransfersListingDto {
  @IsString()
  playerId: string;

  @IsString()
  teamId: string;

  @IsNumber()
  price: number;
}
