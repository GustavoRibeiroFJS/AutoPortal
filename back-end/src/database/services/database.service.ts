import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import 'dotenv/config';
import * as oracledb from 'oracledb';

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  constructor(private readonly configService: ConfigService) {}
  private connectionTRN: oracledb.Connection | null = null;
  private connectionPRD: oracledb.Connection | null = null;

  async onModuleInit() {
    try {
      // Produção
      // oracledb.initOracleClient({ libDir: '/opt/oracle/instantclient_21_18' });

      // Desenvolvimento
      oracledb.initOracleClient({ libDir: 'C:\\oracle\\instantclient_21_18' });

      this.connectionTRN = await oracledb.getConnection({
        user: this.configService.get<string>('database.trn.user'),
        password: this.configService.get<string>('database.trn.password'),
        connectionString: this.configService.get<string>('database.trn.host'),
      });

      console.log('OracleDB TRN conectado com sucesso!');

      this.connectionPRD = await oracledb.getConnection({
        user: this.configService.get<string>('database.prd.user'),
        password: this.configService.get<string>('database.prd.password'),
        connectionString: this.configService.get<string>('database.prd.host'),
      });

      console.log('OracleDB PRD conectado com sucesso!');
    } catch (error) {
      console.error('Erro ao conectar ao OracleDB:', error);
      throw error;
    }
  }

  async query(sql: string, binds: any[] = [], type: 'TRN' | 'PRD' = 'TRN') {
    const connection = type === 'TRN' ? this.connectionTRN : this.connectionPRD;
    if (!connection) {
      throw new Error('A conexão com o banco de dados não foi inicializada.');
    }
    const result = await connection.execute(sql, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    return result.rows;
  }

  async queryInsert(
    sql: string,
    binds: any[] = [],
    type: 'TRN' | 'PRD' = 'TRN',
  ) {
    const connection = type === 'TRN' ? this.connectionTRN : this.connectionPRD;
    if (!connection) {
      throw new Error('A conexão com o banco de dados não foi inicializada.');
    }
    const result = await connection.execute(sql, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
      autoCommit: true,
    });

    return result;
  }

  async onModuleDestroy() {
    if (this.connectionTRN) {
      await this.connectionTRN.close();
      console.log('OracleDB TRN connection closed');
    }
    if (this.connectionPRD) {
      await this.connectionPRD.close();
      console.log('OracleDB PRD connection closed');
    }
  }
}
