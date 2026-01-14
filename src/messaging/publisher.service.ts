import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';
import { Injectable } from '@nestjs/common';
import { RabbitExchanges } from 'src/common/enums/rabbitmq-exchanges.enum';
import { RabbitRoutingKeys } from 'src/common/enums/rabbitmq-routing-keys.enum';

@Injectable()
export class Publisher {
  constructor(private readonly amqp: AmqpConnection) {}

  async publishTeamCreation(userId: string) {
    await this.amqp.publish(
      RabbitExchanges.MESSAGE_WORKER_TOPIC,
      RabbitRoutingKeys.MESSAGE_WORKER_TOPIC_EVENTS_NEW_USER_REGISTRATION,
      { userId },
    );
  }
}
