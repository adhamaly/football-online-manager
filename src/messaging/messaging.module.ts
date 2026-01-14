import { RabbitMQModule } from '@golevelup/nestjs-rabbitmq';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { rabbitMQConfig } from 'src/common/constant/rabbitmq.config';
import { Publisher } from './publisher.service';
import { Consumer } from './consumer.service';
import { TeamsModule } from 'src/teams/teams.module';

@Module({
  imports: [
    TeamsModule,
    RabbitMQModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        ...rabbitMQConfig,
        uri: configService.get<string>('RABBITMQ_URI'),
      }),
    }),
  ],
  providers: [Publisher, Consumer],
  exports: [Publisher, Consumer],
})
export class MessagingModule {}
