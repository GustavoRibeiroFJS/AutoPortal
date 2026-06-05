import { Global, Module } from '@nestjs/common';
import { createLogger } from './logger';

@Global()
@Module({
  providers: [
    {
      provide: 'LOGGER',
      // useFactory: async () => await loggerPromise,
      useFactory: createLogger,
    },
  ],
  exports: ['LOGGER'],
})
export class LoggerModule {}
