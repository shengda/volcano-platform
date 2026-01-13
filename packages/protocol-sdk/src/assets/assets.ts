import UniswapTokenList from "@uniswap/default-token-list";
import { Address } from "../types/Address";
import { ChainId } from "../types/ChainId";
import { TokenInfo, TokenList } from "./types";
import { ChainAddress } from "../types/ChainAddress";
import { Network, SUPPORTED_NETWORKS } from "../networks";
import { ZERO_EX_SEPOLIA_TOKEN_SYMBOLS } from "./ETH_SEPOLIA";

const TOKEN_LIST_BY_CHAIN_ID: ReadonlyMap<ChainId, TokenList> = (() => {
  const result = new Map<ChainId, TokenList>();
  SUPPORTED_NETWORKS.forEach((network: Network) => {
    result.set(network.chainId, network.tokens);
  });
  return result;
})();

export const ZERO_EX_TOKENS_BY_CHAIN: ReadonlyMap<ChainId, string[]> = new Map([
  [ChainId.ETH_SEPOLIA, ZERO_EX_SEPOLIA_TOKEN_SYMBOLS],
]);

export const TOKEN_INFO_BY_CHAIN_ADDRESS: ReadonlyMap<ChainAddress, TokenInfo> =
  (() => {
    const result = new Map<ChainAddress, TokenInfo>();
    for (const tokenList of TOKEN_LIST_BY_CHAIN_ID.values()) {
      for (const token of tokenList.tokens) {
        result.set(ChainAddress.of(token.chainId, token.address), token);
      }
    }

    for (const token of UniswapTokenList.tokens) {
      const chainId = ChainId.ofIntOrThrow(BigInt(token.chainId));
      const address = Address.ofStringOrThrow(token.address);
      const key = ChainAddress.of(chainId, address);

      if (!result.has(key))
        result.set(key, {
          chainId,
          address,
          name: token.name,
          decimals: token.decimals,
          symbol: token.symbol,
          logoURI: token.logoURI,
        });
    }
    return result;
  })();

export const getAssetNameByAddress = (address: string): string => {
  for (const network of SUPPORTED_NETWORKS) {
    for (const token of network.tokens.tokens) {
      if (token.address === address) return token.name;
    }
  }

  return "Unknown Asset";
};
