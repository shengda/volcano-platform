import { getNetworkByChainId } from "@fountain/protocol-sdk/src/networks";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { useMemo } from "react";

export const useTokensByChainId = (
  chainId: string | ChainId | bigint | number | undefined,
) => {
  return useMemo(() => {
    if (!chainId) return [];
    const _chainId = ChainId.ofInt(BigInt(chainId));
    if (_chainId === undefined) return [];
    const network = getNetworkByChainId(_chainId);
    if (network === undefined) return [];
    return network.tokens.tokens;
  }, [chainId]);
};
