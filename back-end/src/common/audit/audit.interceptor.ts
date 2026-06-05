import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { PrismaService } from 'src/prisma/services/prisma.service';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  // 2. Injetamos uma instância do Logger para esta classe
  private readonly logger = new Logger(AuditInterceptor.name);

  constructor(private prisma: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    // 3. Desestruturamos o 'req' para um código mais limpo
    const { method, headers, ip, connection, originalUrl, body } = req;

    return next.handle().pipe(
      tap(async (response) => {
        if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method.toUpperCase())) {
          try {
            await this.prisma.aUDITORIA.create({
              data: {
                FUNC_ID: Number(headers['x-func-id']) || 0,
                SIST_ID: Number(headers['x-sist-id']) || 1,
                TELA_ID: Number(headers['x-tela-id']) || 1,
                AUDI_OPERACAO:
                  headers['x-operacao'] || this.detectOperation(method),
                AUDI_VALOR_OLD: ['PUT', 'PATCH', 'DELETE'].includes(
                  method.toUpperCase(),
                )
                  ? JSON.stringify(req['oldValue'] || null) // Mantida a lógica original do 'oldValue'
                  : null,
                AUDI_VALOR_NEW: ['POST', 'PUT', 'PATCH'].includes(
                  method.toUpperCase(),
                )
                  ? JSON.stringify(response) // A resposta pode ser o novo valor para POSTs
                  : null,
                AUDI_HOST: ip || connection?.remoteAddress,
                AUDI_NOME_USU_LOGADO:
                  headers['x-usuario-logado'] || 'desconhecido',
                AUDI_NOME_MAQUINA: headers['x-maquina'] || 'não informado',
              },
            });
            this.logger.log(
              `Auditoria registrada com sucesso para ${method} ${originalUrl}`,
            );
          } catch (error) {
            // 5. Usamos o logger para registrar erros com mais detalhes.
            this.logger.error(
              'Falha ao registrar log de auditoria:',
              error.stack,
            );
          }
        }
      }),
    );
  }

  private detectOperation(
    method: string,
  ): 'CREATE' | 'UPDATE' | 'DELETE' | 'READ' {
    switch (method.toUpperCase()) {
      case 'POST':
        return 'CREATE';
      case 'PUT':
      case 'PATCH':
        return 'UPDATE';
      case 'DELETE':
        return 'DELETE';
      default:
        return 'READ';
    }
  }
}
