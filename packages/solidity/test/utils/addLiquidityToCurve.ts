import { ethers } from "hardhat";
import { parseEther } from "ethers";
import { signAndExecSafeTransaction } from "../utils";
import {
  ERC20__factory,
  IUniswapV2Router__factory,
  IUniswapV2Factory__factory,
  IUniswapV2Pair__factory,
  IStableSwap,
  ERC20,
} from "../../typechain-types";
import { NATIVE_CURRENCY_ADDRESS } from "../../constants";
import { SafeTransaction } from "@gnosis.pm/safe-contracts";

const STABLE_SWAP_POOL_ADDRESS = "0x5f6c431ac417f0f430b84a666a563fabe681da94";
const UNISWAP_ROUTER_ADDY = "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D";
const UNISWAP_FACTORY_ADDY = "0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f";
const WETH_ADDY = "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2";

async function approveToken({
  safeAddress,
  tokenAddress,
  spender,
  amount,
  safeAccount,
  ownerKeys,
  nonce,
}: {
  tokenAddress: string;
  spender: string;
  amount: string;
  safeAddress: string;
  safeAccount: any;
  ownerKeys: any;
  nonce: number;
}) {
  const approveData = ERC20__factory.createInterface().encodeFunctionData(
    "approve",
    [spender, amount],
  );
  const txApprove: SafeTransaction = {
    to: tokenAddress,
    value: "0",
    data: approveData,
    operation: 0,
    safeTxGas: 10_000_000,
    baseGas: 1,
    gasPrice: 1,
    gasToken: NATIVE_CURRENCY_ADDRESS,
    refundReceiver: safeAddress,
    nonce,
  };

  await (
    await signAndExecSafeTransaction(safeAccount, ownerKeys, txApprove)
  ).wait(1);
}

// we want to provide liquidity: this is a few step process, based on the pool setups + given we only have ETH
// 1. trade ETH for tokenB, as weth <-> tokenA doesn't have a pool
// 2. use tokenB to get some tokenA
// 3. provide liquidity to the curve pool using token A and tokenB
export const provideLiquidityToStableSwap = async ({
  nonce,
  tokenAAddy,
  tokenBAddy,
  tokenA,
  tokenB,
  ownerKeys,
  stableSwap,
  safeAddress,
  safeAccount,
}: {
  nonce: number;
  tokenAAddy: `0x${string}`;
  tokenBAddy: `0x${string}`;
  tokenA: ERC20;
  tokenB: ERC20;
  ownerKeys: any;
  stableSwap: IStableSwap;
  safeAddress: string;
  safeAccount: any;
}) => {
  const uniswapV2Router = IUniswapV2Router__factory.connect(
    UNISWAP_ROUTER_ADDY,
    ethers.provider,
  );

  const uniswapV2Factory = IUniswapV2Factory__factory.connect(
    UNISWAP_FACTORY_ADDY,
    ethers.provider,
  );
  const pairAddress = await uniswapV2Factory.getPair(WETH_ADDY, tokenBAddy);

  const reserves = await IUniswapV2Pair__factory.connect(
    pairAddress,
    ethers.provider,
  ).getReserves();

  // first
  const swapData = uniswapV2Router.interface.encodeFunctionData(
    "swapExactETHForTokens",
    [100000n, [WETH_ADDY, tokenBAddy], safeAddress, 10000000000n],
  );
  const txSwap: SafeTransaction = {
    to: UNISWAP_ROUTER_ADDY,
    value: parseEther("1").toString(),
    data: swapData,
    operation: 0,
    safeTxGas: 10_000_000,
    baseGas: 1,
    gasPrice: 1,
    gasToken: NATIVE_CURRENCY_ADDRESS,
    refundReceiver: safeAddress,
    nonce,
  };
  nonce += 1;

  await (
    await signAndExecSafeTransaction(safeAccount, ownerKeys, txSwap)
  ).wait(1);

  const tokenBBalance = await tokenB.balanceOf(safeAddress);

  await approveToken({
    tokenAddress: tokenBAddy,
    spender: UNISWAP_ROUTER_ADDY,
    amount: tokenBBalance.toString(),
    safeAddress,
    safeAccount,
    ownerKeys,
    nonce,
  });
  nonce += 1;

  // then actually transfer B->A
  const swapData2 = uniswapV2Router.interface.encodeFunctionData(
    "swapExactTokensForTokens",
    [
      Math.floor(Number(tokenBBalance) / 2),
      0,
      [tokenBAddy, tokenAAddy],
      safeAddress,
      10000000000n,
    ],
  );
  const txSwap2: SafeTransaction = {
    to: UNISWAP_ROUTER_ADDY,
    value: "0",
    data: swapData2,
    operation: 0,
    safeTxGas: 10_000_000,
    baseGas: 1,
    gasPrice: 1,
    gasToken: NATIVE_CURRENCY_ADDRESS,
    refundReceiver: safeAddress,
    nonce,
  };
  nonce += 1;

  await (
    await signAndExecSafeTransaction(safeAccount, ownerKeys, txSwap2)
  ).wait(1);
  const tokenBBalanceAfterTrade = await tokenB.balanceOf(safeAddress);
  const tokenABalance = await tokenA.balanceOf(safeAddress);

  // again approve
  await approveToken({
    tokenAddress: tokenAAddy,
    spender: STABLE_SWAP_POOL_ADDRESS,
    amount: tokenABalance.toString(),
    safeAddress,
    safeAccount,
    ownerKeys,
    nonce,
  });
  nonce += 1;
  await approveToken({
    tokenAddress: tokenBAddy,
    spender: STABLE_SWAP_POOL_ADDRESS,
    amount: tokenBBalanceAfterTrade.toString(),
    safeAddress,
    safeAccount,
    ownerKeys,
    nonce,
  });
  nonce += 1;

  // then actually provide liquidity
  const provideLiquidityData = stableSwap.interface.encodeFunctionData(
    "add_liquidity",
    [[tokenABalance, tokenBBalanceAfterTrade.toString()], 0],
  );
  const txProvideLiquidity: SafeTransaction = {
    to: STABLE_SWAP_POOL_ADDRESS,
    value: "0",
    data: provideLiquidityData,
    operation: 0,
    safeTxGas: 10_000_000,
    baseGas: 1,
    gasPrice: 1,
    gasToken: NATIVE_CURRENCY_ADDRESS,
    refundReceiver: safeAddress,
    nonce,
  };
  nonce += 1;
  await (
    await signAndExecSafeTransaction(safeAccount, ownerKeys, txProvideLiquidity)
  ).wait(1);
  return nonce;
};

export const getToken = async ({
  tokenAddy,
  safeAddress,
  nonce,
  safeAccount,
  ownerKeys,
  overrideAmount,
}: {
  tokenAddy: `0x${string}`;
  safeAddress: string;
  nonce: number;
  safeAccount: any;
  ownerKeys: any;
  overrideAmount?: string;
}) => {
  const uniswapV2Router = IUniswapV2Router__factory.connect(
    UNISWAP_ROUTER_ADDY,
    ethers.provider,
  );

  const swapData = uniswapV2Router.interface.encodeFunctionData(
    "swapExactETHForTokens",
    [100000n, [WETH_ADDY, tokenAddy], safeAddress, 10000000000n],
  );
  const txSwap: SafeTransaction = {
    to: UNISWAP_ROUTER_ADDY,
    value: overrideAmount ?? parseEther("1").toString(),
    data: swapData,
    operation: 0,
    safeTxGas: 10_000_000,
    baseGas: 1,
    gasPrice: 1,
    gasToken: NATIVE_CURRENCY_ADDRESS,
    refundReceiver: safeAddress,
    nonce,
  };
  nonce += 1;

  await await signAndExecSafeTransaction(safeAccount, ownerKeys, txSwap);
};
