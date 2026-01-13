import { getRPCUrlOrThrow } from "@fountain/protocol-sdk";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { Chain, Transport } from "viem";
import { base, mainnet, sepolia, arbitrum } from "viem/chains";
import { createConfig, http } from "wagmi";

const SUPPORTED_NETWORKS = [mainnet, sepolia, base, arbitrum] satisfies [
  Chain,
  ...Chain[],
];

const transports = SUPPORTED_NETWORKS.reduce(
  (transports, chain) => {
    transports[chain.id] = http(
      getRPCUrlOrThrow(ChainId.ofIntOrThrow(BigInt(chain.id))),
    );
    return transports;
  },
  {} as Record<(typeof SUPPORTED_NETWORKS)[number]["id"], Transport>,
);

export const wagmiConfigData = {
  chains: SUPPORTED_NETWORKS,
  transports,
} as const;

export const wagmiConfig = createConfig({ ...wagmiConfigData });
