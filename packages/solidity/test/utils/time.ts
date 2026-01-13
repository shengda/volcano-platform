import { ethers } from "hardhat";

export const fastForwardTime = async (seconds: number) => {
  await ethers.provider.send("evm_increaseTime", [seconds]);
  await ethers.provider.send("evm_mine", []);
};

export const getTimeStampNow = async (): Promise<number> => {
  const block = await ethers.provider.getBlock("latest");
  if (!block) throw new Error("No block found");
  return block.timestamp;
};
