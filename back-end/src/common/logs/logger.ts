import 'dotenv/config';
import winston from 'winston';

const logLevels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  verbose: 4,
  debug: 5,
  silly: 6,
};

export async function createLogger() {
  const { SeqTransport } = await import('@datalust/winston-seq');

  return winston.createLogger({
    levels: logLevels,
    level: process.env.LOG_LEVEL || 'info',
    format: winston.format.combine(
      winston.format.timestamp({ format: 'YYYY-MM-DD hh:mm:ss.SSS A' }),
      winston.format.json(),
    ),
    transports: [
      new SeqTransport({
        serverUrl: process.env.SEQ_URL,
        apiKey: process.env.SEQ_API,
        onError: (err) => {
          console.warn('Erro ao enviar log ao SEQ:', err);
        },
      }),
      new winston.transports.Console({
        format: winston.format.combine(
          winston.format.colorize(),
          winston.format.simple(),
        ),
      }),
    ],
  });
}

// export const loggerPromise = createLogger();
