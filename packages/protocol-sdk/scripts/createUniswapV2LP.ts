/* eslint-disable no-console */
import { ethers } from "hardhat";
import { ChainId } from "../src/types/ChainId";
import { getContractAddress } from "../src/addresses";
import {
  IUniswapV2Factory__factory,
  IUniswapV2Router__factory,
  MintableERC20__factory,
} from "@fountain/solidity";
import { parseUnits } from "ethers";
import { tokenInterface } from "../src";

async function main() {
  const mode: "sushiswap" | "uniswap" = "sushiswap";
  const network = await ethers.provider.getNetwork();
  const chainId = ChainId.ofIntOrThrow(network.chainId);
  const signers = await ethers.getSigners();
  const lpOwner = signers[0];
  // this will be the address that is owner of ERC20 tokens (and thus have the power to mint more)
  const publicKeyForOwner = "0x53c50ba3De44A7030D8071c89ebe174f87ff6997";

  // deploy mock erc20 tokens
  const erc20Factory = await ethers.getContractFactory("MintableERC20");
  const mockGCoin = await erc20Factory.deploy(
    [publicKeyForOwner],
    [parseUnits("1000000", 6)],
    "Good Coin",
    "GCOIN",
    6,
    publicKeyForOwner,
  );
  const mockECoin = await erc20Factory.deploy(
    [publicKeyForOwner],
    [parseUnits("1000000", 8)],
    "Evil Coin",
    "ECOIN",
    8,
    publicKeyForOwner,
  );

  const uniswapV2FactoryAddress = getContractAddress(
    chainId,
    mode === "sushiswap" ? "sushiSwapFactory" : "uniswapV2Factory",
  );

  const uniswapV2Factory = IUniswapV2Factory__factory.connect(
    uniswapV2FactoryAddress,
    lpOwner,
  );

  console.log(
    `Created pair for mockGcoin: ${mockGCoin.target} and mockECoin: ${mockECoin.target}`,
  );
  const tx = await uniswapV2Factory.createPair(
    mockGCoin.target,
    mockECoin.target,
  );

  const receipt = await tx.wait();
  console.log("Transaction mined", receipt!.hash);

  const pairAddress = await uniswapV2Factory.getPair(
    mockGCoin.target,
    mockECoin.target,
  );
  console.log("Pair address", pairAddress);

  const uniswapV2RouterAddress = getContractAddress(
    chainId,
    mode === "sushiswap" ? "sushiSwapRouter" : "uniswapV2Router",
  );
  const lpProvisionGcoin = parseUnits("100000", 6);
  const lpProvisionEcoin = parseUnits("100000", 8);

  const approveTx1 = await lpOwner.sendTransaction({
    to: mockGCoin.target,
    value: "0x00",
    data: tokenInterface.encodeFunctionData("approve", [
      uniswapV2RouterAddress,
      lpProvisionGcoin,
    ]),
  });

  const approveTx2 = await lpOwner.sendTransaction({
    to: mockECoin.target,
    value: "0x00",
    data: tokenInterface.encodeFunctionData("approve", [
      uniswapV2RouterAddress,
      lpProvisionEcoin,
    ]),
  });

  const receiptApprove1 = await approveTx1.wait();
  console.log("Approve Transaction 1 mined", receiptApprove1!.hash);
  const receiptApprove2 = await approveTx2.wait();
  console.log("Approve Transaction 2 mined", receiptApprove2!.hash);

  const uniswapV2Router = IUniswapV2Router__factory.connect(
    uniswapV2RouterAddress,
    lpOwner,
  );

  const txLp = await uniswapV2Router.addLiquidity(
    mockGCoin.target,
    mockECoin.target,
    lpProvisionGcoin,
    lpProvisionEcoin,
    0,
    0,
    lpOwner.address,
    new Date().getTime() + 1000,
  );

  const receiptLp = await txLp.wait();
  console.log("LP Transaction mined", receiptLp!.hash);
  const mockGCoinFactory = MintableERC20__factory.connect(
    mockGCoin.target.toString(),
    lpOwner,
  );
  await mockGCoinFactory.transferOwnership(publicKeyForOwner);

  const mockECoinFactory = MintableERC20__factory.connect(
    mockECoin.target.toString(),
    lpOwner,
  );
  await mockECoinFactory.transferOwnership(publicKeyForOwner);
}

main();
