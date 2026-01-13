import { drizzle } from "../../database";
import { StartAutomationTransactionId } from "./schema";
import { startAutomationTransactions } from "./schema";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { TransactionHash } from "@fountain/protocol-sdk/src/types/TransactionHash";
import { eq } from "drizzle-orm";

type UpdateAutomationType = {
  transactionId: StartAutomationTransactionId;
  txData: {
    to: Address;
    value: string;
    data: string;
    operation: 0 | 1;
  };
  taskId: TransactionHash;
  safeTxHash: TransactionHash;
  nonce: number;
};

export const updateStartAutomationTransaction = async ({
  transactionId,
  txData,
  taskId,
  safeTxHash,
  nonce,
}: UpdateAutomationType) => {
  const [updatedTransaction] = await drizzle()
    .update(startAutomationTransactions)
    .set({
      to: txData.to,
      value: txData.value,
      nonce,
      data: txData.data,
      operation: txData.operation,
      taskId,
      safeTxHash,
    })
    .where(eq(startAutomationTransactions.id, transactionId))
    .returning();

  if (!updatedTransaction) {
    throw new Error("Failed to update start automation transaction");
  }

  return updatedTransaction;
};
