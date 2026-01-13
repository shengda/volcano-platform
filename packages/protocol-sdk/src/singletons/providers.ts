import { JsonRpcProvider, Provider } from "ethers";
import { SingletonStore } from "./types";
import { ChainId } from "../types/ChainId";
import { requireNotNullish } from "@fountain/common/src/Undefined";

const providers: SingletonStore<Provider> = {};

export function getProvider(chainId: ChainId): Provider | undefined {
  return providers[chainId];
}

export function getProviderOrThrow(chainId: ChainId) {
  return requireNotNullish(getProvider(chainId));
}

export function setProvider(chainId: ChainId, rpcUrl: string | Provider) {
  providers[chainId] =
    typeof rpcUrl === "string" ? new JsonRpcProvider(rpcUrl) : rpcUrl;
}

export function getRPCUrl(chainId: ChainId): string | undefined {
  switch (chainId) {
    case ChainId.ETH_MAINNET:
      return "https://eth-mainnet.g.alchemy.com/v2/417Bai5xbmYuDAstqQaX9XS6IpMGgVvB";
    case ChainId.ETH_SEPOLIA:
      return "https://eth-sepolia.g.alchemy.com/v2/417Bai5xbmYuDAstqQaX9XS6IpMGgVvB";
    case ChainId.ETH_GOERLI:
      return "https://goerli.infura.io/v3/b65ba4f25f354bbb86e6bc123ac188ea";
    case ChainId.BASE_MAINNET:
      return "https://base-mainnet.g.alchemy.com/v2/417Bai5xbmYuDAstqQaX9XS6IpMGgVvB";
    case ChainId.ARBITRUM_MAINNET:
      return "https://arb-mainnet.g.alchemy.com/v2/417Bai5xbmYuDAstqQaX9XS6IpMGgVvB";
    default:
      return undefined;
  }
}

export function getRPCUrlOrThrow(chainId: ChainId): string {
  return requireNotNullish(getRPCUrl(chainId));
}
