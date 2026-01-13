import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { TeamsModule } from './teams/teams.module';
import { TransfersModule } from './transfers/transfers.module';
import { PlayersModule } from './players/players.module';

@Module({
  imports: [
    AuthModule,
    UsersModule,
    TeamsModule,
    TransfersModule,
    PlayersModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
