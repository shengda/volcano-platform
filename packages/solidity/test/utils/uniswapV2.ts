import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";
import { AbiCoder, Addressable } from "ethers";
import { ethers } from "hardhat";
import { IUniswapV2Pair } from "../../typechain-types";

export const uniswapV2FactoryAbi = [
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "address",
        name: "token0",
        type: "address",
      },
      {
        indexed: true,
        internalType: "address",
        name: "token1",
        type: "address",
      },
      {
        indexed: false,
        internalType: "address",
        name: "pair",
        type: "address",
      },
      { indexed: false, internalType: "uint256", name: "", type: "uint256" },
    ],
    name: "PairCreated",
    type: "event",
  },
];

export const UNISWAP_V2_FACTORY = "0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f";
export const UNISWAP_V2_ROUTER = "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D";

export const deployUniswapV2Pair = async (
  deployer: HardhatEthersSigner,
  token0Address: string | Addressable,
  token1Address: string | Addressable,
) => {
  const abiCoder = new AbiCoder();
  const address0Padded = abiCoder
    .encode(["address"], [token0Address])
    .slice(2, 66);
  const address1Padded = abiCoder
    .encode(["address"], [token1Address])
    .slice(2, 66);

  const tx = await deployer.sendTransaction({
    to: UNISWAP_V2_FACTORY,
    // 0xc9c65396 is the function signature for createPair
    data: `0xc9c65396${address0Padded}${address1Padded}`,
  });

  const factoryInterface = new ethers.Interface(uniswapV2FactoryAbi);
  const receipt = await tx.wait();
  if (!receipt) throw new Error("Failed to deploy Uniswap V2 pair");
  const pairCreatedLog = factoryInterface.decodeEventLog(
    "PairCreated",
    receipt?.logs[0]?.data!,
  );
  const pairAddress = pairCreatedLog[2];
  return ethers.getContractAt("IUniswapV2Pair", pairAddress);
};

export const deployUniswapV2Router = async (weth: string) => {
  const uniswapV2Router = await ethers.getContractFactory(
    "TestUniswapV2Router",
  );
  return await uniswapV2Router.deploy(UNISWAP_V2_FACTORY, weth);
};

export const getAmountOut = async (
  pair: IUniswapV2Pair,
  inputAsset: string,
  inputAmount: bigint,
) => {
  const reserves = await pair.getReserves();
  const token0 = await pair.token0();
  const token1 = await pair.token1();
  const inputReserve = token0 === inputAsset ? reserves[0] : reserves[1];
  const outputReserve = token1 === inputAsset ? reserves[0] : reserves[1];
  const inputAmountWithFee = inputAmount * 997n;
  const numerator = inputAmountWithFee * outputReserve;
  const denominator = inputReserve * 1000n + inputAmountWithFee;
  return numerator / denominator;
};

export const getAmountIn = async (
  pair: IUniswapV2Pair,
  outputAsset: string,
  outputAmount: bigint,
) => {
  const reserves = await pair.getReserves();
  const token0 = await pair.token0();
  const token1 = await pair.token1();
  const outputReserve = token0 === outputAsset ? reserves[0] : reserves[1];
  const inputReserve = token1 === outputAsset ? reserves[0] : reserves[1];
  const numerator = outputAmount * inputReserve * 1000n;
  const denominator = (outputReserve - outputAmount) * 997n;
  return numerator / denominator + 1n;
};
