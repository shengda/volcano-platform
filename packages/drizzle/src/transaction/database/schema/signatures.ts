import { defaultColumns } from "../../../database/helpers";
import {
  DelegateSmartContractTransactionId,
  DelegateSwapId,
  DelegateTransferId,
  OwnerSmartContractTransactionId,
  OwnerSwapId,
  OwnerTransferId,
  PolicyUpdateTransactionId,
  RejectTransactionId,
  SafeOwnershipTransactionId,
  StartAutomationTransactionId,
  WalletId,
  delegateSmartContractTransactions,
  delegateSwaps,
  delegateTransfers,
  ownerSmartContractTransactions,
  ownerSwaps,
  ownerTransfers,
  policyUpdateTransactions,
  rejectTransactions,
  safeOwnershipTransactions,
  startAutomationTransactions,
  wallets,
  safeIntents,
  SafeIntentId,
  WalletConnectTxId,
  walletConnectTxs,
} from "../../../database/schema";
import { FountainId } from "@fountain/common/src/FountainId";
import { relations } from "drizzle-orm";
import { pgTable, varchar, text, unique } from "drizzle-orm/pg-core";

export const signatureIdPrefix = "sig";
export type SignatureId = FountainId<typeof signatureIdPrefix>;

export const signatures = pgTable(
  "signatures",
  {
    ...defaultColumns(signatureIdPrefix),
    ownerTransferId: varchar("owner_transfer_id", { length: 32 })
      .$type<OwnerTransferId>()
      .references(() => ownerTransfers.id),
    ownerSwapId: varchar("owner_swap_id", { length: 32 })
      .$type<OwnerSwapId>()
      .references(() => ownerSwaps.id),
    ownerSmartContractTransactionId: varchar(
      "owner_smart_contract_transaction_id",
      { length: 32 },
    )
      .$type<OwnerSmartContractTransactionId>()
      .references(() => ownerSmartContractTransactions.id),
    delegateTransferId: varchar("delegate_transfer_id", { length: 32 })
      .$type<DelegateTransferId>()
      .references(() => delegateTransfers.id),
    delegateSwapId: varchar("delegate_swap_id", { length: 32 })
      .$type<DelegateSwapId>()
      .references(() => delegateSwaps.id),
    delegateSmartContractTransactionId: varchar(
      "delegate_smart_contract_transaction_id",
      { length: 32 },
    )
      .$type<DelegateSmartContractTransactionId>()
      .references(() => delegateSmartContractTransactions.id),
    rejectTransactionId: varchar("reject_transaction_id", { length: 32 })
      .$type<RejectTransactionId>()
      .references(() => rejectTransactions.id),
    policyUpdateTransactionId: varchar("policy_update_transaction_id", {
      length: 32,
    })
      .$type<PolicyUpdateTransactionId>()
      .references(() => policyUpdateTransactions.id),
    safeOwnershipTransactionId: varchar("safe_ownership_transaction_id", {
      length: 32,
    })
      .$type<SafeOwnershipTransactionId>()
      .references(() => safeOwnershipTransactions.id),
    startAutomationTransactionId: varchar("start_automation_transaction_id", {
      length: 32,
    })
      .$type<StartAutomationTransactionId>()
      .references(() => startAutomationTransactions.id),
    walletConnectTxId: varchar("wallet_connect_tx_id", {
      length: 32,
    })
      .$type<WalletConnectTxId>()
      .references(() => walletConnectTxs.id),
    safeIntentId: varchar("safe_intent_id", {
      length: 32,
    })
      .$type<SafeIntentId>()
      .references(() => safeIntents.id),
    walletId: varchar("wallet_id", { length: 32 })
      .$type<WalletId>()
      .notNull()
      .references(() => wallets.id),
    signature: text("signature").notNull(),
  },
  (t) => ({
    unqOwnerTransfer: unique().on(t.ownerTransferId, t.walletId),
    unqOwnerSwap: unique().on(t.ownerSwapId, t.walletId),
    unqOwnerSmartContractTx: unique().on(
      t.ownerSmartContractTransactionId,
      t.walletId,
    ),
    unqDelegateTransfer: unique().on(t.delegateTransferId, t.walletId),
    unqDelegateSwap: unique().on(t.delegateSwapId, t.walletId),
    unqDelegateSmartContractTransaction: unique().on(
      t.delegateSmartContractTransactionId,
      t.walletId,
    ),
    unqRejectTx: unique().on(t.rejectTransactionId, t.walletId),
    unqPolicyUpdateTx: unique().on(t.policyUpdateTransactionId, t.walletId),
    unqSafeOwnershipTx: unique().on(t.safeOwnershipTransactionId, t.walletId),
    unqStartAutomationTx: unique().on(
      t.startAutomationTransactionId,
      t.walletId,
    ),
    unqWalletConnectTx: unique().on(t.walletConnectTxId, t.walletId),
  }),
);

export const signaturesRelations = relations(signatures, ({ one }) => ({
  ownerTransfer: one(ownerTransfers, {
    fields: [signatures.ownerTransferId],
    references: [ownerTransfers.id],
  }),
  ownerSwap: one(ownerSwaps, {
    fields: [signatures.ownerSwapId],
    references: [ownerSwaps.id],
  }),
  ownerSmartContractTransaction: one(ownerSmartContractTransactions, {
    fields: [signatures.ownerSmartContractTransactionId],
    references: [ownerSmartContractTransactions.id],
  }),
  delegateTransfer: one(delegateTransfers, {
    fields: [signatures.delegateTransferId],
    references: [delegateTransfers.id],
  }),
  delegateSwap: one(delegateSwaps, {
    fields: [signatures.delegateSwapId],
    references: [delegateSwaps.id],
  }),
  delegateSmartContractTransaction: one(delegateSmartContractTransactions, {
    fields: [signatures.delegateSmartContractTransactionId],
    references: [delegateSmartContractTransactions.id],
  }),
  rejectTransaction: one(rejectTransactions, {
    fields: [signatures.rejectTransactionId],
    references: [rejectTransactions.id],
  }),
  policyUpdateTransaction: one(policyUpdateTransactions, {
    fields: [signatures.policyUpdateTransactionId],
    references: [policyUpdateTransactions.id],
  }),
  safeOwnershipTransaction: one(safeOwnershipTransactions, {
    fields: [signatures.safeOwnershipTransactionId],
    references: [safeOwnershipTransactions.id],
  }),
  startAutomationTransaction: one(startAutomationTransactions, {
    fields: [signatures.startAutomationTransactionId],
    references: [startAutomationTransactions.id],
  }),
  walletConnectTx: one(walletConnectTxs, {
    fields: [signatures.walletConnectTxId],
    references: [walletConnectTxs.id],
  }),
  safeIntent: one(safeIntents, {
    fields: [signatures.safeIntentId],
    references: [safeIntents.id],
  }),
  wallet: one(wallets, {
    fields: [signatures.walletId],
    references: [wallets.id],
  }),
}));
