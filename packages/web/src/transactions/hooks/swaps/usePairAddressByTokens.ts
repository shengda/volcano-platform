import { getContractAddress, NULL_ADDRESS } from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { useMemo } from "react";
import { useAccount, useReadContract } from "wagmi";

interface PairAddressByTokensProps {
  tokenA: Address;
  tokenB: Address;
  chainId?: number;
}

export function usePairAddressByTokens(
  props: PairAddressByTokensProps | undefined,
  mode: "sushiswap" | "uniswap" = "uniswap",
) {
  const { chainId: connectedChain } = useAccount();

  const definedChainId = props?.chainId ?? connectedChain;

  const factoryAddress =
    definedChainId !== undefined
      ? getContractAddress(
          definedChainId,
          mode === "sushiswap" ? "sushiSwapFactory" : "uniswapV2Factory",
        )
      : undefined;

  const { data, isLoading } = useReadContract(
    props && factoryAddress
      ? {
          abi: [
            {
              inputs: [
                {
                  internalType: "address",
                  name: "token0",
                  type: "address",
                },
                {
                  internalType: "address",
                  name: "token1",
                  type: "address",
                },
              ],
              name: "getPair",
              outputs: [
                {
                  internalType: "address",
                  name: "",
                  type: "address",
                },
              ],
              stateMutability: "view",
              type: "function",
            },
          ],
          address: factoryAddress,
          functionName: "getPair",
          chainId: definedChainId,
          args: [props.tokenA, props.tokenB],
        }
      : undefined,
  );

  const validatedPairAddress = useMemo(() => {
    if (data === NULL_ADDRESS) {
      return undefined;
    }
    return data;
  }, [data]);

  return {
    pairAddress: validatedPairAddress,
    isLoading,
  };
}
