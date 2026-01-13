import { yoga } from "./graphql";
import { config } from "@fountain/drizzle/src/config";
import { setProtocolProviders } from "@fountain/drizzle/src/config/setProtocolProviders";
import { initSentry } from "@fountain/drizzle/src/middleware/sentry";
import { setupSubByChainId } from "@fountain/drizzle/src/transaction/secrets-management/automationSubscription";
import { LOG } from "@fountain/protocol-sdk/src/logs/logger";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import "json-bigint-patch";
import { createServer } from "node:http";

setProtocolProviders();

const environment = config("server.environment");
const notLocalhost = environment !== "local";
const isProduction = environment === "production";
if (isProduction) {
  initSentry(environment);
}

const server = createServer(yoga);
const port = config("server.port");
server.listen(port);
LOG.info(`GraphQL server listening on port ${port}...`);
if (notLocalhost) {
  setupSubByChainId(ChainId.ETH_SEPOLIA);
  setupSubByChainId(ChainId.BASE_MAINNET);
  setupSubByChainId(ChainId.ETH_MAINNET);
  setupSubByChainId(ChainId.ARBITRUM_MAINNET);
}
