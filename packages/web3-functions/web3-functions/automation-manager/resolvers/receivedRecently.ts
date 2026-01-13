import { ethers, Provider } from "ethers";
import { StaticJsonRpcProvider } from "@ethersproject/providers";
import { RecentlyReceivedSchema } from "./types";
const abiCoder = ethers.AbiCoder.defaultAbiCoder();

interface TransferLog {
  sender: string;
  receiver: string;
  amount: bigint;
  blockNumber: number;
}

export const validateRecentlyReceived = async (
  rawResolverArgs: string,
  provider: StaticJsonRpcProvider | Provider,
) => {
  const parsedArgs = RecentlyReceivedSchema.parse(JSON.parse(rawResolverArgs));

  const currBlock = await provider.getBlockNumber();

  if (parsedArgs.receiver === ethers.ZeroAddress) {
    throw new Error("Receiver cannot be the zero address");
  }

  const logs = await provider.getLogs({
    address: parsedArgs.tokenAddress,
    topics: [
      ethers.id("Transfer(address,address,uint256)"),
      null,
      ethers.zeroPadValue(parsedArgs.receiver, 32),
    ],
    // + 1 here because currBlock is included --> last 5 blocks for block 38 would be:
    // 34, 35, 36, 37, 38. So last 4 blocks isn't 38-4 but rather 38-4+1 --> 35, 36, 37, 38
    fromBlock: currBlock - parsedArgs.blockDiff + 1,
  });

  const transferLogs: TransferLog[] = logs.map((log) => {
    return {
      sender: abiCoder.decode(["address"], log.topics[1])[0],
      receiver: abiCoder.decode(["address"], log.topics[2])[0],
      amount: abiCoder.decode(["uint256"], log.data)[0],
      blockNumber: log.blockNumber,
    };
  });

  const receivedAmount = transferLogs.reduce((acc, log) => {
    if (
      log.receiver === parsedArgs.receiver &&
      log.sender !== parsedArgs.receiver
    ) {
      return acc + log.amount;
    }
    return acc;
  }, 0n);

  return receivedAmount >= BigInt(parsedArgs.amount);
};
