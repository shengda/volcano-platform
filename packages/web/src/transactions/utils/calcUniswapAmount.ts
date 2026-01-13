import { WETH_MAINNET_ADDRESS } from "@fountain/protocol-sdk/src/assets/ETH_MAINNET";
import { getProvider } from "@fountain/protocol-sdk/src/singletons";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { ethers } from "ethers";

const UNISWAP_ROUTER_V2_ABI = [
  "function getAmountsOut(uint amountIn, address[] memory path) public view returns (uint[] memory amounts)",
  "function getAmountsIn(uint amountOut, address[] memory path) public view returns (uint[] memory amounts)",
];

const UNISWAP_V2_ROUTER_MAINNET_ADDRESS =
  "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D";

export interface CalcUniswapAmountProps {
  tokenA: string;
  tokenB: string;
  amount: bigint;
  calculatingOutput: boolean;
}

export const calcUniswapAmountV2 = async ({
  tokenA,
  tokenB,
  amount: _amount,
  calculatingOutput,
}): Promise<bigint> => {
  // Initialize provider
  const provider = getProvider(ChainId.ETH_MAINNET);

  // Create a contract instance
  const routerContract = new ethers.Contract(
    UNISWAP_V2_ROUTER_MAINNET_ADDRESS,
    UNISWAP_ROUTER_V2_ABI,
    provider,
  );

  // SUPER HACK: hardcode going through WETH if tokenA and tokenB are not WETH
  let path: string[];
  if (![tokenA, tokenB].includes(WETH_MAINNET_ADDRESS)) {
    path = [tokenA, WETH_MAINNET_ADDRESS, tokenB];
  } else {
    path = [tokenA, tokenB];
  }

  const amountsOut = calculatingOutput
    ? await routerContract.getAmountsOut?.(_amount, path)
    : await routerContract.getAmountsIn?.(_amount, path);

  return calculatingOutput ? amountsOut[path.length - 1] : amountsOut[0];
};
