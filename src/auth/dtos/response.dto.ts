import { Prisma, Team, User } from '@prisma/client';

export class AuthResponseDto {
  accessToken: string;
  user: User;
}
