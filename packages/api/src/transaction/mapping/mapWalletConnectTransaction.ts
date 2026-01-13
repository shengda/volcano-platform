import {
  ConnectMapper,
  OwnerTransactionMapper,
  TransactionContext,
} from "./mapTransaction";
import { walletConnectTxs } from "@fountain/drizzle/src/database/schema";

export type WalletConnectTransactionMapper = OwnerTransactionMapper &
  ConnectMapper & {
    __typename: "WalletConnectTransaction";
  };

export const mapWalletConnectTransaction = ({
  tx,
  context,
}: {
  tx: typeof walletConnectTxs.$inferSelect;
  context: TransactionContext;
}): WalletConnectTransactionMapper => {
  return {
    __typename: "WalletConnectTransaction",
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
    // wallet connect specific fields
    pairingTopic: tx.pairingTopic,
    eventId: tx.eventId,
    topic: tx.topic,
    sourceName: tx.sourceName ?? "",
  };
};
