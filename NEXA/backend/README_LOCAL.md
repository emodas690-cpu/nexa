# Backend local sin Docker

Este backend queda listo para correr localmente con SQLite y recarga automática.

## Requisitos

- Node.js 20 o superior
- npm 10 o superior

## Primer arranque

```bash
cd /Users/alexisjcr7/Documents/New\ project/NEXA/backend
npm install
npm run setup:dev
npm run dev
```

## Qué hace esta configuración

- Usa SQLite en `backend/prisma/data/dev.db` mediante `DATABASE_URL=file:./data/dev.db`
- Levanta el backend en `http://localhost:4001`
- Observa cambios con `nodemon`
- Deja la IA en modo mock para probar rápido sin claves externas

## Comandos útiles

```bash
npm run db:generate
npm run db:push
npm run seed
npm run build
```
