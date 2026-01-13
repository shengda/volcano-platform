/* eslint-disable no-console */

import hre, { ethers } from "hardhat";
import { getContractAddress } from "../src";
import { Wallet } from "ethers";
import { IUniswapV2Factory__factory } from "@fountain/solidity";
import { ECOIN_ADDY_BASE, GCOIN_ADDY_BASE } from "../src/assets/BASE_MAINNET";

async function main() {
  const gcoinAddy = GCOIN_ADDY_BASE;
  const ecoinAddy = ECOIN_ADDY_BASE;

  const deployer = new Wallet(process.env.PLAYGROUND_KEY!, ethers.provider);
  const factoryInterface = IUniswapV2Factory__factory.createInterface();

  const tx = {
    to: getContractAddress(hre.network.config.chainId!, "uniswapV2Factory"),
    data: factoryInterface.encodeFunctionData("createPair", [
      gcoinAddy,
      ecoinAddy,
    ]),
    value: "0",
  };
  const receipt = await (await deployer.sendTransaction(tx)).wait();
  console.log("receipt", receipt);
  if (!receipt) throw new Error("Failed to deploy Uniswap V2 pair");
  const pairCreatedLog = factoryInterface.decodeEventLog(
    "PairCreated",
    receipt!.logs[0].data!,
  );
  const pairAddress = pairCreatedLog[2];
  // eslint-disable-next-line no-console
  console.log("pairAddress", pairAddress);
}

main();
