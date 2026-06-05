import { Inject, Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { Logger } from 'winston';

@Injectable()
export class HttpLoggerMiddleware implements NestMiddleware {
  constructor(@Inject('LOGGER') private readonly logger: Logger) {}

  use(req: Request, res: Response, next: NextFunction) {
    const { method, originalUrl, body, query, params } = req;
    const start = Date.now();

    res.on('finish', () => {
      const duration = Date.now() - start;
      const { statusCode } = res;

      let level: 'info' | 'warn' | 'error' | 'debug' = 'info';

      if (statusCode >= 500) level = 'error';
      else if (statusCode >= 400) level = 'warn';
      else if (statusCode >= 300) level = 'debug';
      else level = 'info';

      const safeBody = { ...body };
      if ('senha' in safeBody) safeBody.senha = '[REDACTED]';

      // Protege contra erros do logger
      try {
        this.logger.log(
          level,
          `[HTTP] ${method} ${originalUrl} ${statusCode} - ${duration}ms`,
          {
            method,
            url: originalUrl,
            statusCode,
            duration,
            body: safeBody,
            query,
            params,
          },
        );
      } catch (err) {
        console.warn('Falha ao enviar log:', err);
      }
    });

    next();
  }
}
