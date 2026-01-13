import { getPlaygroundConfig } from "./utils";
import { LOG } from "@fountain/protocol-sdk/src/logs/logger";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import BN from "bignumber.js";
import { Provider } from "ethers";

export const setPrice = async ({
  chainId,
  token0Addy,
  token1Addy,
  targetPrice,
  providerOverride,
  mode = "uniswap",
  simulate = false,
}: {
  chainId: ChainId;
  token0Addy: Address;
  token1Addy: Address;
  targetPrice: number;
  providerOverride?: Provider;
  simulate?: boolean;
  mode?: "sushiswap" | "uniswap"; // defaults to uniswap
}) => {
  const { token0, token1, uniswapV2Pair, uniswapV2Router, ownerWallet } =
    await getPlaygroundConfig({
      token0Addy,
      providerOverride,
      token1Addy,
      chainId,
      mode,
    });

  await _setPrice({
    token0,
    token1,
    targetPrice,
    uniswapV2Pair,
    uniswapV2Router,
    simulate,
    ownerWallet,
  });
};

export const _setPrice = async ({
  token0,
  token1,
  targetPrice: _targetPrice,
  uniswapV2Pair,
  uniswapV2Router,
  ownerWallet,
  simulate,
}) => {
  const targetPrice = new BN(_targetPrice.toString());
  ////////////////////////////////////////////////////////////////////////////////
  // first get the reserves, and ensure they are in the same order as our input //
  ////////////////////////////////////////////////////////////////////////////////
  const currentReserves = await uniswapV2Pair.getReserves();
  const reservesCorrectOrder = (await uniswapV2Pair.token0()) === token0.target;

  const token0Decimals = new BN((await token0.decimals()).toString());
  const token1Decimals = new BN((await token1.decimals()).toString());

  const decimalDiff = token1Decimals.minus(token0Decimals);

  let reservesForToken0, reservesForToken1;

  if (reservesCorrectOrder) {
    reservesForToken0 = new BN(currentReserves[0].toString());
    reservesForToken1 = new BN(currentReserves[1].toString());
  } else {
    reservesForToken0 = new BN(currentReserves[1].toString());
    reservesForToken1 = new BN(currentReserves[0].toString());
  }
  const kConstant = reservesForToken0.multipliedBy(reservesForToken1);

  const currentPrice = reservesForToken0
    .div(reservesForToken1)
    .shiftedBy(Number(token1Decimals) - Number(token0Decimals));

  LOG.info("Current estimated price is", currentPrice.toString());
  LOG.info("target price is ", targetPrice.toString());

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////
  // since we are resetting price to 1, we will buy token1 if the current price is > 1 (need to reduce token0s price)
  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////
  const buyingToken1 = currentPrice.gt(targetPrice);

  let path;
  let tradeSize;
  if (buyingToken1) {
    path = [token1, token0];
    const expectedReserves1 = kConstant
      .shiftedBy(decimalDiff.toNumber())
      .div(targetPrice)
      .sqrt();

    tradeSize = expectedReserves1.minus(reservesForToken1);
  } else {
    const expectedReserves0 = kConstant
      .shiftedBy(-decimalDiff.toNumber())
      .multipliedBy(targetPrice)
      .sqrt();

    path = [token0, token1];
    tradeSize = expectedReserves0.minus(reservesForToken0);
  }
  tradeSize = tradeSize.toFixed(0);

  ////////////////////////////////////////////////////////////////////////////
  // simulate the trade by calculating what our reserves will be afterwards //
  ////////////////////////////////////////////////////////////////////////////
  if (simulate) {
    const amountsOut = await uniswapV2Router.getAmountsOut(
      tradeSize.toString(),
      path,
    );

    let newReservesToken0, newReservesToken1;
    if (buyingToken1) {
      newReservesToken0 = reservesForToken0.minus(new BN(amountsOut[1]));
      newReservesToken1 = reservesForToken1.plus(new BN(amountsOut[0]));
    } else {
      newReservesToken0 = reservesForToken0.plus(new BN(amountsOut[0]));
      newReservesToken1 = reservesForToken1.minus(new BN(amountsOut[1]));
    }

    const newExpectedPrice = newReservesToken0
      .div(newReservesToken1)
      .shiftedBy(Number(token1Decimals) - Number(token0Decimals));

    LOG.info(
      "So the expected output price is",
      newExpectedPrice.toString(),
      ". Starting to mint now",
    );

    return;
  }

  if (tradeSize === "0") {
    LOG.info("Trade size is 0, skipping");
    return;
  }

  LOG.info("Went past the simulation");
  await (
    await path[0]
      .connect(ownerWallet)
      .mint(ownerWallet.address, tradeSize.toString())
  ).wait(1);

  LOG.info("Completed minting. Preparing to approve");
  await (
    await path[0].approve(uniswapV2Router.target, tradeSize.toString())
  ).wait(1);

  LOG.info("Approved token 0 for trade. Preparing to swap");

  await (
    await uniswapV2Router
      .connect(ownerWallet)
      .swapExactTokensForTokens(
        tradeSize.toString(),
        0,
        [path[0].target, path[1].target],
        ownerWallet.address,
        new Date().getTime() + 1000,
      )
  ).wait(1);
  LOG.info("Swapped tokens");
};
