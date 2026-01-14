import { RabbitSubscribe } from '@golevelup/nestjs-rabbitmq';
import { Injectable } from '@nestjs/common';
import { RabbitExchanges } from 'src/common/enums/rabbitmq-exchanges.enum';
import { RabbitQueues } from 'src/common/enums/rabbitmq-queues.enum';
import { RabbitRoutingKeys } from 'src/common/enums/rabbitmq-routing-keys.enum';
import { TeamsService } from 'src/teams/teams.service';

@Injectable()
export class Consumer {
  constructor(private readonly teamService: TeamsService) {}

  @RabbitSubscribe({
    exchange: RabbitExchanges.MESSAGE_WORKER_TOPIC,
    routingKey:
      RabbitRoutingKeys.MESSAGE_WORKER_TOPIC_EVENTS_NEW_USER_REGISTRATION,
    queue: RabbitQueues.MESSAGE_WORKER_TOPIC_EVENTS_NEW_USER_REGISTRATION,
    queueOptions: {
      durable: true,
    },
    errorHandler: (channel, messages, error) => {
      console.log(`: ${error}`);
      channel.nack(messages, false, false);
    },
  })
  async handleTeamCreation(msg: { userId: string }) {
    await this.teamService.createInitialTeam(msg.userId);
  }
}
