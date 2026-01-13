/* eslint-disable no-console */
import { ethers } from "hardhat";
import { getContractAddress, setProvider } from "../src";
import { Address } from "../src/types/Address";
import { ChainId } from "../src/types/ChainId";
import { AutomationManager__factory } from "@fountain/solidity";

async function main() {
  const network = await ethers.provider.getNetwork();
  const chainId = ChainId.ofIntOrThrow(network.chainId);
  setProvider(chainId, ethers.provider);
  const signer = new ethers.Wallet(
    process.env.AUTOMATION_OWNER_KEY!,
    ethers.provider,
  );
  const automationManagerAddress = getContractAddress(
    chainId,
    "automationManager",
  );

  const automationManager = AutomationManager__factory.connect(
    automationManagerAddress,
    signer,
  );

  const tx = await automationManager.cancelAutomation(
    Address.ofStringOrThrow("0x9A570D022a979f5cEF9d71663C8145158E551aD7"),
    0n,
    "0xf2c353994f750b82e13d415f5fc6e9ded3960cbdbbb70301d508be0a075d0b1d",
  );

  const receipt = await tx.wait();
  console.log(receipt!.hash);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
