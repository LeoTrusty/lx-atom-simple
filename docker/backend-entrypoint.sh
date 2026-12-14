#!/bin/sh
set -eu

cd /app/backend

if [ "${RUN_MIGRATIONS:-false}" = "true" ]; then
  echo "[entrypoint] prisma migrate deploy"
  pnpm exec prisma migrate deploy
fi

exec "$@"
