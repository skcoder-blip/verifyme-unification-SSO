# Build Stage 1
# This build created a staging docker image
FROM node:16-bullseye AS build

COPY --chown=node:node package.json yarn.lock ./
RUN yarn install --frozen-lockfile 
COPY --chown=node:node src ./src
COPY --chown=node:node . ./
RUN yarn build
RUN yarn obfuscate:api


# Run-time stage
FROM node:16-bullseye-slim
RUN apt-get update && apt-get install -y wget
COPY --chown=node:node --from=build package.json yarn.lock ./
COPY --chown=node:node --from=build dist-obfuscated ./dist-obfuscated
COPY --chown=node:node --from=build db-seeds /app/db-seeds

RUN yarn install --frozen-lockfile --production && \
    yarn cache clean

CMD [ "node", "dist-obfuscated/start.js" ]
