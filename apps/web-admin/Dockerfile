# apps/web-admin/Dockerfile
FROM node:22-slim AS builder

WORKDIR /app

# Copy root workspace files and frontend package
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/web-admin/package.json ./apps/web-admin/package.json
COPY apps/web-admin/tsconfig.json ./apps/web-admin/tsconfig.json
COPY apps/web-admin/tsconfig.node.json ./apps/web-admin/tsconfig.node.json
COPY apps/web-admin/vite.config.ts ./apps/web-admin/vite.config.ts
COPY apps/web-admin/index.html ./apps/web-admin/index.html
COPY apps/web-admin/src/styles.css ./apps/web-admin/src/styles.css
COPY apps/web-admin/src ./apps/web-admin/src

RUN corepack enable && corepack pnpm install --frozen-lockfile
WORKDIR /app/apps/web-admin
RUN pnpm build

FROM nginx:stable-alpine AS runtime
COPY --from=builder /app/apps/web-admin/dist /usr/share/nginx/html
COPY apps/web-admin/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
