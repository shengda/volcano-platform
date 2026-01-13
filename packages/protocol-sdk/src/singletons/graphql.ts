import { SingletonStore } from "./types";
import { ChainId } from "../types/ChainId";
import { requireNotNullish } from "@fountain/common/src/Undefined";

import { GraphQLClient } from "graphql-request";

export const CHAIN_ID_TO_ENDPOINT = {
  [ChainId.ETH_MAINNET.toString()]:
    "https://subgraph.satsuma-prod.com/6b8b1581aa7a/hassans-team--3645964/fountain-mainnet/version/v0.0.9-oct-23/api",
  [ChainId.ETH_SEPOLIA.toString()]:
    "https://subgraph.satsuma-prod.com/6b8b1581aa7a/hassans-team--3645964/fountain-sepolia/version/v0.0.6-proxies/api",
  [ChainId.BASE_MAINNET.toString()]:
    "https://subgraph.satsuma-prod.com/6b8b1581aa7a/hassans-team--3645964/fountain-base/version/v0.0.6-proxies/api",
  [ChainId.ARBITRUM_MAINNET.toString()]:
    "https://subgraph.satsuma-prod.com/6b8b1581aa7a/hassans-team--3645964/fountain-arbitrum/version/v0.0.6-proxies/api",
};

const clients: SingletonStore<GraphQLClient> = {};

export function getGraphQlClient(chainId: ChainId) {
  return (
    clients[chainId] ||
    setGraphQlClient(
      chainId,
      requireNotNullish(CHAIN_ID_TO_ENDPOINT[chainId.toString()]),
    )
  );
}

export function getGraphQlClientOrThrow(chainId: ChainId) {
  return requireNotNullish(getGraphQlClient(chainId));
}

export function setGraphQlClient(chainId: ChainId, endpoint: string) {
  const newClient = new GraphQLClient(endpoint);
  clients[chainId] = newClient;
  return newClient;
}
