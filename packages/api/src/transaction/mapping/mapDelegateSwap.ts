import {
  DelegateTransactionMapper,
  SwapMapper,
  TransactionContext,
} from "./mapTransaction";
import { delegateSwaps } from "@fountain/drizzle/src/database/schema";

export type DelegateSwapMapper = DelegateTransactionMapper &
  SwapMapper & {
    __typename: "DelegateSwap";
  };

export const mapDelegateSwap = ({
  tx,
  context,
}: {
  tx: typeof delegateSwaps.$inferSelect;
  context: TransactionContext;
}): DelegateSwapMapper => {
  return {
    __typename: "DelegateSwap",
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
    // delegate transaction specific fields
    delegateAddress: tx.delegate,
    groupId: tx.groupId,
    transactionIndex: tx.transactionIndex,
    delegateTxHash: tx.delegateTxHash,
    // swap specific fields
    swap: {
      sellToken: tx.sellToken,
      buyToken: tx.buyToken,
      sellAmount: tx.sellAmount,
      buyAmount: tx.buyAmount,
      recipient: tx.recipient,
      type: tx.type,
    },
  } as const;
};
