import { getContractAddress } from "@fountain/protocol-sdk";
import { LOG } from "@fountain/protocol-sdk/src/logs/logger";
import { getProviderOrThrow } from "@fountain/protocol-sdk/src/singletons";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import {
  IUniswapV2Factory__factory,
  IUniswapV2Router__factory,
  MintableERC20__factory,
  IUniswapV2Pair__factory,
  IUniswapV2Pair,
} from "@fountain/solidity";
import BN from "bignumber.js";
import { Provider, Wallet } from "ethers";

export const getPriceWithAddress = async ({
  token0Addy,
  token1Addy,
  provider,
  uniswapV2Pair,
}: {
  token0Addy: Address;
  token1Addy: Address;
  provider: Provider;
  uniswapV2Pair: IUniswapV2Pair;
}) => {
  const currentReserves = await uniswapV2Pair.connect(provider).getReserves();

  const token0FromReserves = await uniswapV2Pair.token0();

  const pairOrderingMatchesInput = token0Addy === token0FromReserves;
  let reserveForToken0, reserveForToken1;
  if (pairOrderingMatchesInput) {
    reserveForToken0 = new BN(currentReserves[0].toString());
    reserveForToken1 = new BN(currentReserves[1].toString());
  } else {
    reserveForToken0 = new BN(currentReserves[1].toString());
    reserveForToken1 = new BN(currentReserves[0].toString());
  }

  const token0Decimals = await MintableERC20__factory.connect(
    token0Addy,
    provider,
  ).decimals();
  const token1Decimals = await MintableERC20__factory.connect(
    token1Addy,
    provider,
  ).decimals();

  return reserveForToken0
    .div(reserveForToken1)
    .shiftedBy(Number(token1Decimals) - Number(token0Decimals));
};

export const getPlaygroundConfig = async ({
  token0Addy,
  token1Addy,
  chainId,
  providerOverride,
  mode = "uniswap",
}: {
  token0Addy: Address;
  token1Addy: Address;
  chainId: ChainId;
  providerOverride?: Provider;
  mode?: "sushiswap" | "uniswap"; // defaults to uniswap
}) => {
  const provider = providerOverride ?? getProviderOrThrow(chainId);

  const ownerWallet = new Wallet(process.env.PLAYGROUND_KEY!, provider);

  const uniswapV2FactoryAddress = getContractAddress(
    chainId,
    mode === "sushiswap" ? "sushiSwapFactory" : "uniswapV2Factory",
  );

  const uniswapV2Factory = IUniswapV2Factory__factory.connect(
    uniswapV2FactoryAddress,
    ownerWallet,
  );
  LOG.info("chainId now is", chainId);

  const pairAddress = await uniswapV2Factory.getPair(token0Addy, token1Addy);
  LOG.info("afterwards now is", chainId);
  if (!pairAddress) {
    throw new Error("Pair address not found");
  }

  const token0 = MintableERC20__factory.connect(token0Addy, ownerWallet);
  const token1 = MintableERC20__factory.connect(token1Addy, ownerWallet);

  const uniswapV2Pair = IUniswapV2Pair__factory.connect(
    pairAddress,
    ownerWallet,
  );

  const uniswapV2RouterAddress = getContractAddress(
    chainId,
    mode === "sushiswap" ? "sushiSwapRouter" : "uniswapV2Router",
  );

  const uniswapV2Router = IUniswapV2Router__factory.connect(
    uniswapV2RouterAddress,
    ownerWallet,
  );

  LOG.info("end of this line", chainId);

  return {
    token0,
    token1,
    uniswapV2Router,
    uniswapV2RouterAddress,
    ownerWallet,
    uniswapV2Pair,
    pairAddress,
  };
};
