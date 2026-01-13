import { AutomationTxType } from "../../graphql/generated/types.generated";
import { OwnerTransactionMapper, TransactionContext } from "./mapTransaction";
import { startAutomationTransactions } from "@fountain/drizzle/src/database/schema";
import { TransactionHash } from "@fountain/protocol-sdk/src/types/TransactionHash";

export type StartAutomationTransactionMapper = OwnerTransactionMapper & {
  __typename: "StartAutomationTransaction";
  type: AutomationTxType | null;
  taskId: TransactionHash | null;
  name: string | null;
};

export const mapStartAutomationTransaction = ({
  tx,
  context,
}: {
  tx: typeof startAutomationTransactions.$inferSelect;
  context: TransactionContext;
}): StartAutomationTransactionMapper => {
  return {
    __typename: "StartAutomationTransaction",
    // base transaction fields
    transactionId: tx.id,
    safeId: tx.safeId,
    safeAddress: context.safe.address,
    chainId: context.safe.chainId,
    txData: {
      to: tx.to,
      value: tx.value,
      data: tx.data,
      operation: tx.operation,
    },
    createdById: tx.createdBy,
    createdAt: tx.createdAt,
    context: context,
    // owner transaction specific fields
    nonce: tx.nonce,
    safeTxHash: tx.safeTxHash,
    type: tx.type,
    taskId: tx.taskId ? TransactionHash.ofStringOrThrow(tx.taskId) : null,
    name: tx.name,
  } as const;
};
