# Next.js (@atoms/app) standalone 产物。
# 不用 # syntax=docker/dockerfile:1，避免 BuildKit 额外拉取 Docker Hub 语法镜像。


FROM node:22-bookworm-slim AS base
ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
RUN corepack enable && corepack prepare pnpm@11.28.5 --activate
WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY backend/package.json ./backend/
COPY packages/shared/package.json ./packages/shared/
COPY packages/agent/package.json ./packages/agent/
COPY frontend/app/package.json ./frontend/app/
COPY frontend/preview/package.json ./frontend/preview/
RUN pnpm install --frozen-lockfile

FROM deps AS build
ARG NEXT_PUBLIC_API_BASE=http://localhost:4000/v1
ARG NEXT_PUBLIC_PREVIEW_ORIGIN=http://localhost:5173
ENV NEXT_PUBLIC_API_BASE=$NEXT_PUBLIC_API_BASE
ENV NEXT_PUBLIC_PREVIEW_ORIGIN=$NEXT_PUBLIC_PREVIEW_ORIGIN
# Workspace filters may pull shared types; keep packages present for tracing.
COPY packages/shared ./packages/shared
COPY packages/agent ./packages/agent
COPY frontend/app ./frontend/app
RUN pnpm --filter @atoms/shared build \
  && pnpm --filter @atoms/app build

FROM node:22-bookworm-slim AS runner
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
WORKDIR /app

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

# standalone 在 monorepo 下通常落在 frontend/app/.next/standalone/
COPY --from=build /app/frontend/app/public ./frontend/app/public
COPY --from=build --chown=nextjs:nodejs /app/frontend/app/.next/standalone ./
COPY --from=build --chown=nextjs:nodejs /app/frontend/app/.next/static ./frontend/app/.next/static

USER nextjs
EXPOSE 3000
CMD ["node", "frontend/app/server.js"]
