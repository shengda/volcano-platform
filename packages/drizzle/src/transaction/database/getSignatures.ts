import { drizzle } from "../../database";
import { WalletId, contacts, wallets } from "../../database/schema";
import { TransactionId } from "./getTransactions";
import {
  delegateSmartContractTransactionIdPrefix,
  delegateSwapIdPrefix,
  delegateTransferIdPrefix,
  ownerSmartContractTransactionIdPrefix,
  ownerSwapIdPrefix,
  ownerTransferIdPrefix,
  policyUpdateTransactionIdPrefix,
  rejectTransactionIdPrefix,
  safeOwnershipTransactionIdPrefix,
  signatures,
  startAutomationTransactionIdPrefix,
  SafeIntentId,
  safeIntentIdPrefix,
  walletConnectTxIdPrefix,
} from "./schema";
import { unreachable } from "@fountain/common/src/Assert";
import { FountainId } from "@fountain/common/src/FountainId";
import { SQL, eq, and } from "drizzle-orm";

export type Signature = Awaited<ReturnType<typeof getSignatures>>[number];

export const getSignatures = ({
  transactionId,
  walletId,
}: {
  transactionId?: TransactionId | SafeIntentId;
  walletId?: WalletId;
}) => {
  const conditions: SQL<unknown>[] = [];
  if (transactionId) {
    const key = getTransactionIdColumnKey(transactionId);
    conditions.push(eq(signatures[key], transactionId));
  }
  if (walletId) {
    conditions.push(eq(signatures.walletId, walletId));
  }
  return drizzle()
    .select({
      walletId: signatures.walletId,
      signature: signatures.signature,
      createdAt: signatures.createdAt,
      walletAddress: wallets.address,
      walletStatus: wallets.status,
      walletContactId: wallets.contactId,
      walletOrganizationId: wallets.organizationId,
      walletCreatedBy: wallets.createdBy,
      walletCreatedAt: wallets.createdAt,
      walletName: wallets.name,
      walletChainIds: wallets.chainIds,
      walletType: contacts.type,
      walletUserId: contacts.userId,
    })
    .from(signatures)
    .innerJoin(wallets, eq(wallets.id, signatures.walletId))
    .innerJoin(contacts, eq(contacts.id, wallets.contactId))
    .where(and(...conditions));
};

// TODO maybe reuse this for the webhook bullshit
export const createSignature = ({
  transactionId,
  walletId,
  signature,
}: {
  transactionId: TransactionId;
  walletId: typeof signatures.$inferInsert.walletId;
  signature: typeof signatures.$inferInsert.signature;
}) => {
  const key = getTransactionIdColumnKey(transactionId);
  return drizzle()
    .insert(signatures)
    .values({
      [key]: transactionId,
      walletId,
      signature,
    })
    .returning();
};

const getTransactionIdColumnKey = (
  transactionId: TransactionId | SafeIntentId,
) => {
  type ColumnKey = keyof (typeof signatures)["_"]["columns"];
  if (FountainId.isFountainId(ownerTransferIdPrefix, transactionId)) {
    return "ownerTransferId" satisfies ColumnKey;
  }

  if (FountainId.isFountainId(ownerSwapIdPrefix, transactionId)) {
    return "ownerSwapId" satisfies ColumnKey;
  }

  if (
    FountainId.isFountainId(
      ownerSmartContractTransactionIdPrefix,
      transactionId,
    )
  ) {
    return "ownerSmartContractTransactionId" satisfies ColumnKey;
  }

  if (FountainId.isFountainId(delegateTransferIdPrefix, transactionId)) {
    return "delegateTransferId" satisfies ColumnKey;
  }

  if (FountainId.isFountainId(delegateSwapIdPrefix, transactionId)) {
    return "delegateSwapId" satisfies ColumnKey;
  }

  if (
    FountainId.isFountainId(
      delegateSmartContractTransactionIdPrefix,
      transactionId,
    )
  ) {
    return "delegateSmartContractTransactionId" satisfies ColumnKey;
  }

  if (FountainId.isFountainId(rejectTransactionIdPrefix, transactionId)) {
    return "rejectTransactionId" satisfies ColumnKey;
  }

  if (FountainId.isFountainId(policyUpdateTransactionIdPrefix, transactionId)) {
    return "policyUpdateTransactionId" satisfies ColumnKey;
  }

  if (
    FountainId.isFountainId(safeOwnershipTransactionIdPrefix, transactionId)
  ) {
    return "safeOwnershipTransactionId" satisfies ColumnKey;
  }

  if (
    FountainId.isFountainId(startAutomationTransactionIdPrefix, transactionId)
  ) {
    return "startAutomationTransactionId" satisfies ColumnKey;
  }

  if (FountainId.isFountainId(safeIntentIdPrefix, transactionId)) {
    return "safeIntentId" satisfies ColumnKey;
  }
  if (FountainId.isFountainId(walletConnectTxIdPrefix, transactionId)) {
    return "walletConnectTxId" satisfies ColumnKey;
  }

  unreachable(transactionId);
  throw new Error("Invalid transaction ID");
};
