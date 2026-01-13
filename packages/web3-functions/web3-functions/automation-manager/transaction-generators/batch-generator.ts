import { StaticJsonRpcProvider } from "@ethersproject/providers";
import { generateTransaction } from ".";
import { Tx, BatchGeneratorSchema } from "./types";
import { encodeMulti } from "ethers-multisend";
import { Provider } from "ethers";
import { GelatoSecrets } from "../types";

export const generateBatchTransaction = async ({
  automationManagerAddress,
  transactionArgs,
  safeAddress,
  provider,
  chainId,
  secrets,
}: {
  automationManagerAddress: string;
  transactionArgs: string;
  safeAddress: string;
  provider: StaticJsonRpcProvider | Provider;
  secrets?: GelatoSecrets;
  chainId: number;
}): Promise<Tx> => {
  const parsedArgs = BatchGeneratorSchema.parse(JSON.parse(transactionArgs));
  const transactions = await Promise.all(
    parsedArgs.map(async (tx) => {
      return await generateTransaction({
        automationManagerAddress,
        safeAddress,
        transactionGenerator: tx.generator,
        transactionArgs: tx.transactionArgs,
        provider,
        secrets,
        chainId,
      });
    }),
  );
  const batch = encodeMulti(transactions);
  return {
    to: batch.to,
    data: batch.data,
    value: batch.value,
    operation: batch.operation!,
  };
};
