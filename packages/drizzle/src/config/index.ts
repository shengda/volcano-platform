import { getRPCUrlOrThrow } from "@fountain/protocol-sdk";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import "dotenv/config";

const authResolvers = {
  "auth.impersonate.enabled": () => env("AUTH_IMPERSONATE") === "true",
  "auth.impersonate.email": () => env("AUTH_IMPERSONATE_EMAIL"),
  "auth.auth0.domain": () =>
    env("AUTH_AUTH0_DOMAIN") ?? "login.fountainplatform.com",
  "auth.auth0.clientId": () => env("AUTH_AUTH0_CLIENT_ID"),
  "auth.auth0.clientSecret": () => env("AUTH_AUTH0_CLIENT_SECRET"),
};

const databaseResolvers = {
  "database.host": () => env("DB_HOST", "localhost"),
  "database.port": () => parseNumber(env("DB_PORT")),
  "database.user": () => env("DB_USER", "fountain"),
  "database.password": () => env("DB_PASSWORD", "password"),
  "database.name": () => env("DB_NAME", "fountain-platform"),
};

const protocolResolvers = {
  "protocol.mainnet.rpcUrl": () =>
    env("PROTOCOL_MAINNET_RPC_URL", getRPCUrlOrThrow(ChainId.ETH_MAINNET)),
  "protocol.base.rpcUrl": () =>
    env("PROTOCOL_BASE_RPC_URL", getRPCUrlOrThrow(ChainId.BASE_MAINNET)),
  "protocol.goerli.rpcUrl": () =>
    env("PROTOCOL_GOERLI_RPC_URL", getRPCUrlOrThrow(ChainId.ETH_GOERLI)),
  "protocol.sepolia.rpcUrl": () =>
    env("PROTOCOL_SEPOLIA_RPC_URL", getRPCUrlOrThrow(ChainId.ETH_SEPOLIA)),
  "protocol.arbitrum.rpcUrl": () =>
    env(
      "PROTOCOL_ARBITRUM_RPC_URL",
      getRPCUrlOrThrow(ChainId.ARBITRUM_MAINNET),
    ),
  "protocol.alchemy.apiKey": () =>
    env("PROTOCOL_ALCHEMY_API_KEY", "417Bai5xbmYuDAstqQaX9XS6IpMGgVvB"),
};

const serverResolvers = {
  "server.port": () => parseNumber(env("PORT", "3000")),
  "server.environment": () => env("ENVIRONMENT", "local"),
};

const emailResolvers = {
  "email.sendgrid.apiKey": () => env("EMAIL_SEND_GRID_API_KEY", ""),
};

const priceResolvers = {
  "price.cmc.apiKey": () =>
    env("PRICE_CMC_API_KEY", "424c74db-0563-4a12-867e-e087b007254a"),
};

const swapResolvers = {
  "swap.0x.apiKey": () => env("ZERO_EX_API_KEY"),
  "swap.lifi.apiKey": () => env("LIFI_API_KEY"),
};

const integrationResolvers = {
  "slack.clientId": () => env("SLACK_CLIENT_ID"),
  "slack.clientSecret": () => env("SLACK_CLIENT_SECRET"),
  "slack.stateSecret": () => env("SLACK_STATE_SECRET"),
};

const urlResolvers = {
  "url.frontend": () => env("URL_FRONTEND", "http://localhost:5173"),
  "url.slack.redirect": () =>
    env(
      "SLACK_REDIRECT_URL",
      "http://localhost:5173/integrations/slack/callback",
    ),
};

const kmsResolvers = {
  "kms.projectId": () => env("KMS_PROJECT_ID", "dev-fountain-platform"),
  "kms.locationId": () => env("KMS_LOCATION_ID", "us-east1"),
  "kms.keyRingId": () => env("KMS_KEY_RING_ID", "dev-fountain-keys-us-east1"),
  "kms.keyId": () => env("KMS_KEY_ID", "fountain-db-signing"),
  "kms.versionId": () => env("KMS_VERSION_ID", "1"),
};

const resolvers = {
  ...authResolvers,
  ...databaseResolvers,
  ...protocolResolvers,
  ...serverResolvers,
  ...emailResolvers,
  ...priceResolvers,
  ...urlResolvers,
  ...swapResolvers,
  ...kmsResolvers,
  ...integrationResolvers,
};

type ResolvedValues = {
  [K in keyof typeof resolvers]: ReturnType<(typeof resolvers)[K]>;
};

const cache: Partial<ResolvedValues> = {};

export function config<T extends keyof ResolvedValues>(
  key: T,
  def?: ResolvedValues[T],
) {
  if (key in cache === false) {
    cache[key] = (resolvers[key]() as ResolvedValues[T]) ?? def;
  }

  return cache[key] as ResolvedValues[T];
}

export function setConfig<T extends keyof ResolvedValues>(
  key: T,
  value: ResolvedValues[T],
) {
  cache[key] = value;
}

function env(key: string): string | undefined;
function env(key: string, def: string): string;
function env(key: string, def?: string) {
  const value = process.env[key] ?? def;
  return value;
}

function parseNumber(value: string): number;
function parseNumber(value: string | undefined): number | undefined;
function parseNumber(value: string | undefined): number | undefined {
  if (value === undefined) return undefined;
  return parseInt(value);
}
