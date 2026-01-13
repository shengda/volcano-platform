import {
  NATIVE_CURRENCY_ADDRESS,
  TokenBasicInfo,
} from "@fountain/protocol-sdk";
import { SUPPORTED_NETWORKS } from "@fountain/protocol-sdk/src/networks";
import { useMemo } from "react";
import { erc20Abi } from "viem";
import { useReadContracts, UseReadContractsReturnType } from "wagmi";

type Props = {
  chainId?: number;
  address?: `0x${string}`;
  disabled?: boolean;
};
export const useTokenByAddress = ({
  chainId = 1,
  address,
  disabled = false,
}: Props = {}): {
  token?: TokenBasicInfo;
  isError: boolean;
  error: UseReadContractsReturnType["error"];
  isLoading?: boolean;
  isValid?: boolean;
} => {
  const { data, isLoading, isError, error } = useReadContracts({
    contracts: [
      {
        abi: erc20Abi,
        address,
        chainId,
        functionName: "decimals",
      },
      {
        abi: erc20Abi,
        address,
        chainId,
        functionName: "name",
      },
      {
        abi: erc20Abi,
        address,
        chainId,
        functionName: "symbol",
      },
    ],
    query: {
      enabled: !!address && address !== NATIVE_CURRENCY_ADDRESS && !disabled,
    },
  });

  const isValid = useMemo(() => {
    if (!data) return undefined;
    return !data.some((d) => d.status === "failure");
  }, [data]);

  const token = useMemo((): TokenBasicInfo | undefined => {
    // user selected native token
    if (address === NATIVE_CURRENCY_ADDRESS) {
      const network = SUPPORTED_NETWORKS.find(
        (network) => network.chainId.toString() === chainId.toString(),
      );
      // NOTE: this assumes the first token in our network list is the native token
      const nativeToken = network?.tokens.tokens[0];
      if (!nativeToken) return;
      return {
        address: nativeToken.address,
        decimals: nativeToken.decimals,
        name: nativeToken.name,
        symbol: nativeToken.symbol,
      };
    }

    if (!data || !address) return;
    const [decimalsData, nameData, symbolData] = data;
    if (decimalsData.error || nameData.error || symbolData.error) return;
    return {
      address,
      name: nameData.result,
      symbol: symbolData.result,
      decimals: decimalsData.result,
    };
  }, [address, chainId, data]);

  return { token, isError, isLoading, isValid, error };
};
