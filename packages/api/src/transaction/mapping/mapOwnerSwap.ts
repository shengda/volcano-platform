import {
  OwnerTransactionMapper,
  SwapMapper,
  TransactionContext,
} from "./mapTransaction";
import { ownerSwaps } from "@fountain/drizzle/src/database/schema";

export type OwnerSwapMapper = OwnerTransactionMapper &
  SwapMapper & {
    __typename: "OwnerSwap";
  };

export const mapOwnerSwap = ({
  tx,
  context,
}: {
  tx: typeof ownerSwaps.$inferSelect;
  context: TransactionContext;
}): OwnerSwapMapper => {
  return {
    __typename: "OwnerSwap",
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
