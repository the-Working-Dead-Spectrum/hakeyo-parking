FROM node:20-slim AS builder

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
  python3 \
  make \
  g++ \
  openssl \
  && rm -rf /var/lib/apt/lists/*

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY backend/package.json ./backend/package.json

RUN corepack enable && pnpm install --frozen-lockfile --filter=backend

COPY backend/prisma ./backend/prisma
RUN --mount=type=cache,target=/root/.local/share/pnpm/store \
  pnpm --filter=backend exec prisma generate

COPY tsconfig.json ./tsconfig.json
COPY backend/tsconfig.json ./backend/tsconfig.json
COPY backend/tsconfig.build.json ./backend/tsconfig.build.json
COPY backend/src ./backend/src

RUN pnpm --filter=backend exec nest build

FROM node:20-slim AS runner

WORKDIR /app/backend

RUN apt-get update && apt-get install -y --no-install-recommends \
  dumb-init \
  openssl \
  && rm -rf /var/lib/apt/lists/*

COPY --from=builder /app/node_modules /app/node_modules
COPY --from=builder /app/backend/node_modules /app/backend/node_modules
COPY --from=builder /app/backend/dist /app/backend/dist
COPY --from=builder /app/backend/package.json /app/backend/package.json
COPY --from=builder /app/backend/prisma /app/backend/prisma

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/main.js"]
