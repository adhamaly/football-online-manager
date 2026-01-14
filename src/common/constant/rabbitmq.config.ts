import { RabbitExchanges } from '../enums/rabbitmq-exchanges.enum';
import { RabbitMQConfig } from '@golevelup/nestjs-rabbitmq';

export const rabbitMQConfig: Omit<RabbitMQConfig, 'uri'> = {
  exchanges: [
    {
      name: RabbitExchanges.MESSAGE_WORKER_TOPIC,
      type: 'topic',
    },
  ],
  connectionInitOptions: { wait: false },
};
