import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    // Lembre-se de habilitar o logger em produção
    logger: false,
  });

  app.enableCors({
    // Produção
    // origin: 'http://portal.fjs.org.br',

    // Homologação
    // origin: 'http://172.16.0.6:3000',

    // Desenvolvimento
    // origin: 'http://localhost:3000',

    //Maquina local
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  });

  app.use(cookieParser());

  const configurationService = app.get(ConfigService);
  const port = configurationService.get<number>('port');

  if (!port) {
    throw new Error('A porta do servidor não está definida.');
  }

  await app.listen(port);
}
bootstrap();
