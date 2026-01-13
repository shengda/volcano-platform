import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { getPriceWithAddress } from "@fountain/drizzle/src/playground/utils";
import { getContractAddress, getProviderOrThrow } from "@fountain/protocol-sdk";
import {
  IUniswapV2Factory__factory,
  IUniswapV2Pair__factory,
} from "@fountain/solidity";

export const getPriceByReserves: NonNullable<
  QueryResolvers["getPriceByReserves"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  let contractName = "uniswapV2Factory";
  if (input.mode === "sushiswap") {
    contractName = "sushiSwapFactory";
  }

  const uniswapV2FactoryAddress = getContractAddress(
    input.chainId,
    contractName as "uniswapV2Factory" | "sushiSwapFactory",
  );

  const provider = getProviderOrThrow(input.chainId);
  const uniswapV2Factory = IUniswapV2Factory__factory.connect(
    uniswapV2FactoryAddress,
    provider,
  );

  const pairAddress = await uniswapV2Factory.getPair(
    input.token0,
    input.token1,
  );

  const price = await getPriceWithAddress({
    token0Addy: input.token0,
    token1Addy: input.token1,
    uniswapV2Pair: IUniswapV2Pair__factory.connect(pairAddress, provider),
    provider,
  });
  return price.toString();
};
