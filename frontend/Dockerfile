FROM node:20-slim AS builder

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
  python3 \
  make \
  g++ \
  && rm -rf /var/lib/apt/lists/*

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY frontend/package.json ./frontend/package.json

RUN corepack enable && pnpm install --frozen-lockfile --filter=frontend

COPY frontend/nuxt.config.ts ./frontend/nuxt.config.ts
COPY frontend/src ./frontend/src
COPY frontend/composables ./frontend/composables
COPY frontend/layouts ./frontend/layouts
COPY frontend/pages ./frontend/pages
COPY frontend/screens ./frontend/screens
COPY frontend/public ./frontend/public
COPY frontend/app.vue ./frontend/app.vue
COPY frontend/error.vue ./frontend/error.vue

RUN pnpm --filter=frontend exec nuxt build

FROM node:20-slim AS runner

WORKDIR /app/frontend

RUN apt-get update && apt-get install -y --no-install-recommends dumb-init && rm -rf /var/lib/apt/lists/*

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/frontend/.output ./.output
COPY --from=builder /app/frontend/package.json ./package.json

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3000

EXPOSE 3000

ENTRYPOINT ["dumb-init", "--"]
CMD ["node", ".output/server/index.mjs"]
