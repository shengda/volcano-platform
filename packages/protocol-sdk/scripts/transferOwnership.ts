/* eslint-disable no-console */
import { ethers } from "hardhat";
import { ChainId } from "../src/types/ChainId";
import { getContractAddress } from "../src/addresses";
import { AutomationManager__factory } from "@fountain/solidity";

async function main() {
  const automationManagerAddress = getContractAddress(
    ChainId.ETH_SEPOLIA,
    "automationManager",
  );
  const automationManager = AutomationManager__factory.connect(
    automationManagerAddress,
    ethers.provider,
  );
  console.log("Secret signer is", await automationManager.secretSigner());
}

main();
