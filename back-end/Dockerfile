# =================================================================
#  Estágio 1: Builder - Responsável por compilar a aplicação
# =================================================================
FROM node:20-bullseye AS builder


WORKDIR /app

# Copia os manifestos de pacotes
COPY package*.json ./

# Instala TODAS as dependências
RUN npm install

# Copia o restante do código-fonte (incluindo a pasta 'prisma')
COPY . .

# Gera o cliente Prisma ANTES do build para que o TypeScript o reconheça
RUN npx prisma generate

# Compila a aplicação (ex: TypeScript para JavaScript)
RUN npm run build


# =================================================================
#  Estágio 2: Final - Responsável por rodar a aplicação
# =================================================================

FROM node:20-bullseye-slim


# Instala apenas as dependências de RUNTIME do Oracle
RUN apt-get update && apt-get install -y --no-install-recommends \
    unzip \
    libaio1 \
    curl \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /app


# Copia e configura o Oracle Instant Client
COPY instantclient-basic-linux.x64-21.18.0.0.0dbru.zip /tmp/
RUN unzip /tmp/instantclient-basic-linux.x64-21.18.0.0.0dbru.zip -d /opt/oracle \
 && echo /opt/oracle/instantclient_21_18 > /etc/ld.so.conf.d/oracle-instantclient.conf \
 && ldconfig \
 && rm /tmp/instantclient-basic-linux.x64-21.18.0.0.0dbru.zip

# Define as variáveis de ambiente para o Oracle Client
ENV LD_LIBRARY_PATH=/opt/oracle/instantclient_21_18
ENV PATH=$PATH:/opt/oracle/instantclient_21_18

# Copia o manifesto de pacotes (útil para metadados)
COPY package*.json ./

# Em vez de reinstalar, copia a pasta node_modules COMPLETA do estágio builder.

# Ela já contém o cliente Prisma gerado.
COPY --from=builder /app/node_modules ./node_modules

# Copia o código JÁ COMPILADO do estágio 'builder'
COPY --from=builder /app/dist ./dist

# Copia o schema do Prisma para a imagem final (necessário para o Prisma Client em runtime)
COPY --from=builder /app/prisma ./prisma

# Expõe a porta que a aplicação usará, lembrando de trocar a porta antes de subir em produção
EXPOSE 3009

# Comando para iniciar a aplicação
CMD ["node", "dist/main"] 