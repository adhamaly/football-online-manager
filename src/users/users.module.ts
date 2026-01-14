import { Module } from '@nestjs/common';
import { UsersService } from './user.service';

@Module({
  providers: [UsersService],
  controllers: [],
  exports: [UsersService],
})
export class UsersModule {}
