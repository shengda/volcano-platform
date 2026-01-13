import { getContractAddress, getProviderOrThrow } from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { IUniswapV2Factory__factory } from "@fountain/solidity";
import { useQuery } from "@tanstack/react-query";

type Props = {
  chainId?: number;
  tokenA?: Address;
  tokenB?: Address;
};

export const getUniswapV2PoolAddress = async (props: Required<Props>) => {
  const factory = IUniswapV2Factory__factory.connect(
    getContractAddress(props.chainId, "uniswapV2Factory"),
    getProviderOrThrow(ChainId.ofIntOrThrow(BigInt(props.chainId))),
  );
  return await factory.getPair(props.tokenA, props.tokenB);
};

export const useUniswapV2PoolAddress = (props: Props | undefined) => {
  return useQuery({
    queryKey: [
      "uniswapV2PoolAddress",
      props?.chainId,
      props?.tokenA,
      props?.tokenB,
    ],
    queryFn: async () => {
      const { chainId, tokenA, tokenB } = props ?? {};
      if (chainId === undefined || !tokenA || !tokenB) {
        return undefined;
      }
      return await getUniswapV2PoolAddress({
        chainId,
        tokenA,
        tokenB,
      });
    },
  });
};
