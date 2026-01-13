VERSION 0.7
FROM node:20.10.0-alpine
WORKDIR /app
RUN apk add --no-cache tini
ENTRYPOINT ["/sbin/tini", "--"]

moonrepo:
  # Since we're mostly running Earthly for builds.
  ENV CI=true
  # Install certain required dependencies and moonrepo.
  RUN apk add --no-cache bash curl && npm install -g @moonrepo/cli
  # https://github.com/moonrepo/moon/issues/1203
  ENV MOON_TOOLCHAIN_FORCE_GLOBALS=1
  # https://pnpm.io/installation#using-corepack
  RUN corepack enable pnpm && corepack prepare pnpm@8.11.0 --activate

scaffold:
  FROM +moonrepo
  COPY . .
  ARG package
  RUN moon docker scaffold $package
  SAVE ARTIFACT /app/.moon/docker/workspace
  SAVE ARTIFACT /app/.moon/docker/sources

build:
  FROM +moonrepo
  ARG package
  CACHE /root/.local/share/pnpm/store/v3
  COPY (+scaffold/workspace --package=$package) .
  RUN moon docker setup
  COPY (+scaffold/sources --package=$package) .
  RUN moon run $package:build
  RUN moon docker prune
  SAVE ARTIFACT /app

dist:
  ARG GITHUB_SHA
  BUILD ./packages/rest+dist --GITHUB_SHA=$GITHUB_SHA
  BUILD ./packages/api+dist --GITHUB_SHA=$GITHUB_SHA

dist-prod:
  ARG GITHUB_SHA
  BUILD ./packages/api+dist-prod --GITHUB_SHA=$GITHUB_SHA
  BUILD ./packages/rest+dist-prod --GITHUB_SHA=$GITHUB_SHA