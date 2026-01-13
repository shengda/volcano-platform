import SafeApiKit from "@safe-global/api-kit";

import { SingletonStore } from "./types";
import { ChainId } from "../types/ChainId";

const apiKits: SingletonStore<SafeApiKit> = {};

const SAFE_API_URI_GOERLI = "https://safe-transaction-goerli.safe.global";
const SAFE_API_URI_SEPOLIA = "https://safe-transaction-sepolia.safe.global";
const SAFE_API_URI_MAINNET = "https://safe-transaction.mainnet.safe.global";
const SAFE_API_URI_ARBITRUM = "https://safe-transaction-arbitrum.safe.global";

const getSafeApiUri = (chainId: ChainId) => {
  switch (chainId) {
    case ChainId.ETH_MAINNET:
      return SAFE_API_URI_MAINNET;
    case ChainId.ETH_GOERLI:
      return SAFE_API_URI_GOERLI;
    case ChainId.ETH_SEPOLIA:
      return SAFE_API_URI_SEPOLIA;
    case ChainId.ARBITRUM_MAINNET:
      return SAFE_API_URI_ARBITRUM;
    default:
      throw new Error(`Unsupported chainId ${chainId}`);
  }
};

export const getSafeApiKit = (chainId: ChainId): SafeApiKit | undefined => {
  return apiKits[chainId];
};

export const setSafeApiKit = (chainId: ChainId): SafeApiKit => {
  const apiKit = new SafeApiKit({
    txServiceUrl: getSafeApiUri(chainId),
    chainId: BigInt(chainId),
  });

  apiKits[chainId] = apiKit;

  return apiKit;
};
