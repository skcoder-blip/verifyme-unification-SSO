FROM node:18.17.0-slim as dependencies

WORKDIR /app

RUN npm install -g pnpm@9.6.0

RUN pnpm config set store-dir ~/.pnpm-store

COPY pnpm-lock.yaml .
RUN --mount=type=cache,target=~/.pnpm-store pnpm fetch
COPY package.json pnpm-workspace.yaml ./

# ============================================================================
FROM dependencies as verifyme-frontend-builder

COPY frontend/package.json /app/frontend
RUN pnpm install --offline --frozen-lockfile

COPY frontend/tsconfig.json frontend/.eslintrc.cjs /app/frontend/
COPY frontend/src /app/frontend/src

RUN frontend/src /app/frontend/src

RUN pnpm --filter=verifyme-frontend build

# ============================================================================
FROM dependencies as verifyme-backend-builder

COPY backend/package.json /app/backend/
COPY backend/yarn.lock /app/backend
RUN pnpm install --offline --frozen-lockfile

RUN pnpm --filter=verifyme-backend --prod deploy pruned

COPY backend/tsconfig.json backend/eslint.config.mjs /app/backend/
COPY backend/start.ts /app/backend
COPY backend/src /app/backend/src

RUN pnpm --filter=verifyme-backend build
# ============================================================================

FROM nginx:1.24.0 as verifyme-frontend

COPY frontend/nginx.conf /etc/nginx/conf.d/localhost.conf

COPY --from=verifyme-frontend-builder /app/verifyme/build /usr/share/nginx/html

# ============================================================================

FROM node:18.17.0-slim as verifyme-backend

WORKDIR /app

COPY --from=verifyme-backend-builder /app/pruned/node_modules /app/node_modules
COPY --from=verifyme-backend-builder /app/backend/dist /app/dist

EXPOSE 5050

CMD ["node", "dist/start.js"]