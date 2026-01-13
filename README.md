# Volcano Monorepo

```
.
├── packages - app components/
│   ├── api - graphql server
│   ├── drizzle - database migrations
│   ├── common - types and libraries
│   ├── protocol-sdk - crypto libraries
│   ├── solidity - hardhat project
│   └── web - react frontend
├── sites - static sites
└── terraform - infrastructure deployment

```

## Installation

- docker
- graphite: https://graphite.dev/docs/install-the-cli

1. install brew

```
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/master/install.sh)"
```

2. install nvm with brew

```
brew install nvm
```

3. install node version 20.10.0
```bash
nvm install 20.10.0
nvm use 20.10.0
```

4. install pnpm version 9.11.0
```bash
npm install -g pnpm@9.11.0
```

5. install proto

```
curl -fsSL https://moonrepo.dev/install/proto.sh | bash
```

6. install moonrepo

```
proto plugin add moon "https://raw.githubusercontent.com/moonrepo/moon/master/proto-plugin.toml"
proto install moon
```

7. install foundry
```
curl -L https://foundry.paradigm.xyz | bash
foundryup
```

## Dev Quickstart

1. Run `moon ci` (from base dir, `volcano`) (and also see) all available commands
2. Add yourself to the allowlist of editors [here](https://github.com/shengda/volcano-platform/blob/main/packages/drizzle/src/access-list/controllers/accessListEditors.ts). This will add you to the allowlist on migration.
3. Go to drizzle directory `cd packages/drizzle`
4. Kill any existing db to start fresh `docker compose down -v`
5. Start/Install postgressql local DB `docker compose up -d  --build db`
6. Copy `.env.example` to `.env` and ask team members for the content of the file with API keys filled in
7. Run migrations `pnpm ts-node src/database/migrate.ts` (from `packages/drizzle` again)

8. Start stack (starts api and web) from `packages/web` `moon run web:dev`
9. Visit the app at http://localhost:5173. You will be redirected to Auth0 login. Sign in using "Sign in with Google".

> 💡 Signups in prod are currently limited to emails on access list

## Common Commands

```moon ci``` - run all the CI tasks including build and testing

```moon run api:typewatch``` - compile typescript in watch mode

```moon run api:hardhat``` - run backend tests that require hardhat node

```moon run web:codegen``` - generate graphql

> 💡 Check in moon.yml file in each package for full list of commands

## Deployment

Deployments can be done in Github actions

Production will be handled by the `Production Push` github action (prod-push.yml)
> Production Push should only move code from the `main` branch

Development will be handled by the `Development Push` github action (push.yml)
> Development Push should only move code from the `main` branch




