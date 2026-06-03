# backend/Dockerfile
FROM node:22-slim AS builder

WORKDIR /app

# Copy workspace root files and backend package
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY backend/package.json ./backend/package.json
COPY backend/tsconfig.json ./backend/tsconfig.json
COPY backend/prisma ./backend/prisma
COPY backend/src ./backend/src
COPY backend/server.ts ./backend/server.ts
COPY backend/scripts ./backend/scripts

RUN apt-get update -y && apt-get install -y openssl ca-certificates && rm -rf /var/lib/apt/lists/*
RUN corepack enable && corepack pnpm install --frozen-lockfile
RUN pnpm --dir backend exec prisma generate --schema=prisma/schema.prisma
RUN pnpm --dir backend build

FROM node:22-slim AS runtime
WORKDIR /app
RUN apt-get update -y && apt-get install -y openssl ca-certificates && rm -rf /var/lib/apt/lists/*

# Copy workspace root files
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY backend/package.json ./backend/package.json

# Install production dependencies only
RUN corepack enable && corepack pnpm install --prod --frozen-lockfile

# Copy application files
COPY backend/dist ./backend/dist
COPY backend/prisma ./backend/prisma

WORKDIR /app/backend
ENV NODE_ENV=production

EXPOSE 4001

CMD ["node", "dist/server.js"]
