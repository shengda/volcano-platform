import { StaticJsonRpcProvider } from "@ethersproject/providers";

import { Tx, LpRemoverSchema } from "./types";

import { AbiCoder, ethers, Provider } from "ethers";
import { GelatoSecrets } from "../types";
import { generateZeroExTransaction } from "./zero-ex-generator";

const abiCoder = AbiCoder.defaultAbiCoder();

export const generateLpRemoverTransaction = async ({
  automationManagerAddress,
  taskId,
  safeAddress,
  transactionArgs,
  provider,
  secrets,
}: {
  automationManagerAddress: string;
  taskId: string;
  safeAddress: string;
  transactionArgs: string;
  provider: StaticJsonRpcProvider | Provider;
  secrets?: GelatoSecrets;
}): Promise<Tx> => {
  const parsedArgs = LpRemoverSchema.parse(JSON.parse(transactionArgs));

  const topics = [
    ethers.id("CalculatedSellAmount(bytes32,uint256,address)"),
    taskId,
  ];

  const lpRemoverLogs = await provider.getLogs({
    // due to delegate call and such, although the lpRemover contract emits, it, counts as the safe address
    address: safeAddress,
    topics,
    fromBlock: parsedArgs.fromBlock ?? 0,
  });

  if (!lpRemoverLogs.length) {
    throw new Error("No logs found for lp remover. Cannot deduce swap amount");
  }
  const spendAmounts = lpRemoverLogs
    .filter((log) => log.topics.length >= 2)
    .map((log) => log.topics[2]);
  if (
    lpRemoverLogs.length > 1 &&
    !spendAmounts.every((hashedAmount) => hashedAmount !== spendAmounts[0])
  ) {
    console.error(`lp remover logs have different spend amounts ${taskId}`);
  }
  const spendAmount = abiCoder.decode(["uint256"], spendAmounts[0]!)[0];

  const rebuiltZeroExParams = {
    ...parsedArgs.swapArgs,
    apiParams: {
      ...parsedArgs.swapArgs.apiParams,
      sellAmount: spendAmount.toString(),
    },
  };

  return generateZeroExTransaction({
    automationManagerAddress,
    transactionArgs: JSON.stringify(rebuiltZeroExParams),
    provider,
    secrets,
  });
};
