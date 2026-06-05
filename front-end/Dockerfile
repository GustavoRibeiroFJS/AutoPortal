# Etapa de build
FROM node:20-alpine AS builder

WORKDIR /app

# Declare os argumentos que serão recebidos do comando docker build
ARG NEXT_PUBLIC_BASE_URL
ARG NEXT_PUBLIC_JWT_SECRET

# Transforme os ARGs em ENVs para que o 'npm run build' possa usá-los
ENV NEXT_PUBLIC_BASE_URL=$NEXT_PUBLIC_BASE_URL
ENV NEXT_PUBLIC_JWT_SECRET=$NEXT_PUBLIC_JWT_SECRET


# Copiamos só os arquivos necessários para instalar dependências
COPY package.json package-lock.json ./

RUN npm install

# Copia o restante do código para dentro da imagem
COPY . .

# Gera a build de produção
RUN npm run build

# Etapa final: imagem leve para execução
FROM node:20-alpine

WORKDIR /app

# Copia apenas os arquivos necessários da build anterior
COPY --from=builder /app /app

# Instala apenas as dependências de produção
RUN npm install

# Informa a porta que o container expõe
EXPOSE 3008

# Comando padrão ao iniciar o container
CMD ["npm", "start"]