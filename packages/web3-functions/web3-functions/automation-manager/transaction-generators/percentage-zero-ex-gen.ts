import {
  ZeroExApiWrapperArgs,
  ZeroExPercentageArgs,
  ZeroExPercentageSchema,
} from "../zero-ex/types";
import { Tx } from "./types";
import { GelatoSecrets } from "../types";
import { StaticJsonRpcProvider } from "@ethersproject/providers";
import { AbiCoder, Interface, Provider } from "ethers";
import BN from "bignumber.js";
import { generateZeroExTransaction } from "./zero-ex-generator";
const abiCoder = AbiCoder.defaultAbiCoder();

export const generatePercentageZeroExTransaction = async ({
  transactionArgs,
  automationManagerAddress,
  safeAddress,
  provider,
  secrets,
}: {
  transactionArgs: string;
  safeAddress: string;
  automationManagerAddress: string;
  provider: StaticJsonRpcProvider | Provider;
  secrets?: GelatoSecrets;
}): Promise<Tx> => {
  const parsedArgs = ZeroExPercentageSchema.parse(JSON.parse(transactionArgs));

  const zeroExParams = await getZeroExApiWrapperArgs({
    parsedArgs,
    safeAddress,
    provider,
  });

  return generateZeroExTransaction({
    transactionArgs: JSON.stringify(zeroExParams),
    automationManagerAddress,
    provider,
    secrets,
  });
};

// only export for testing reasons
export const getZeroExApiWrapperArgs = async ({
  parsedArgs,
  safeAddress,
  provider,
}: {
  parsedArgs: ZeroExPercentageArgs;
  safeAddress: string;
  provider: StaticJsonRpcProvider | Provider;
}) => {
  const percentage = parsedArgs.sellPercentage;
  const tokenInterface = new Interface([
    "function balanceOf(address) view returns (uint256)",
  ]);
  const balanceFetchData = tokenInterface.encodeFunctionData("balanceOf", [
    safeAddress,
  ]);
  let actualAmount: string;

  if (
    parsedArgs.apiParams.sellToken ===
    "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE"
  ) {
    actualAmount = (await provider.getBalance(safeAddress)).toString();
  } else {
    const resp = await provider.call({
      to: parsedArgs.apiParams.sellToken,
      data: balanceFetchData,
    });

    actualAmount = abiCoder.decode(["uint256"], resp)[0].toString();
  }
  if (actualAmount === undefined || actualAmount === null) {
    throw new Error("Failed to fetch balance");
  }
  if (!actualAmount) {
    throw new Error("Actual amount is 0");
  }

  const percentageMultiplier = 1000000000;
  const percentageBN = new BN(percentage)
    .multipliedBy(percentageMultiplier)
    .div(100); // divide by 100 so we have percentage -> 0 -> 1 float
  const actualAmountNumber = new BN(actualAmount)
    .multipliedBy(percentageBN)
    .div(percentageMultiplier)
    .toFixed(0);

  const updatedParams: ZeroExApiWrapperArgs = {
    chainId: parsedArgs.chainId,
    apiParams: {
      ...parsedArgs.apiParams,
      sellAmount: actualAmountNumber.toString(),
    },
  };
  return updatedParams;
};
