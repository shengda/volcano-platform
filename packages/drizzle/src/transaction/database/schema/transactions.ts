import { defaultColumns } from "../../../database/helpers";
import { SafeId, UserId, safes, users } from "../../../database/schema";
import { unconstrainedBigInt } from "../../../database/types";
import { signatures } from "./signatures";
import { Filter } from "@fountain/common/src/Arrays";
import { FountainId } from "@fountain/common/src/FountainId";
import { WithKeys } from "@fountain/common/src/Object";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { TransactionHash } from "@fountain/protocol-sdk/src/types/TransactionHash";
import { relations } from "drizzle-orm";
import { json, pgEnum } from "drizzle-orm/pg-core";
import { pgTable, varchar, integer } from "drizzle-orm/pg-core";
import * as R from "remeda";

// Default transaction columns
export const defaultTransactionColumns = () => ({
  to: varchar("to", { length: 42 }).$type<Address>().notNull(),
  value: varchar("value").notNull(), // Change this as well?
  data: varchar("data").notNull(),
  operation: integer("operation").$type<0 | 1>().notNull(),
});

const defaultTransactionTableColumns = () => ({
  ...defaultTransactionColumns(),
  safeId: varchar("safe_id", { length: 32 })
    .$type<SafeId>()
    .notNull()
    .references(() => safes.id),
  createdBy: varchar("created_by", { length: 32 })
    .$type<UserId>()
    .notNull()
    .references(() => users.id),
});

// Default transfer columns
const defaultTransferColumns = () => ({
  tokenAddress: varchar("token_address", { length: 42 })
    .$type<Address>()
    .notNull(),
  toAddress: varchar("to_address", { length: 42 }).$type<Address>().notNull(),
  amount: unconstrainedBigInt("amount").notNull(),
});

export const swapType = pgEnum("swap_type", ["Uniswap", "ZeroEx", "LiFi"]);

// Default swap columns
const defaultSwapColumns = () => ({
  sellToken: varchar("sell_token", { length: 42 }).$type<Address>().notNull(),
  buyToken: varchar("buy_token", { length: 42 }).$type<Address>().notNull(),
  sellAmount: unconstrainedBigInt("sell_amount").notNull(),
  buyAmount: unconstrainedBigInt("buy_amount"),
  recipient: varchar("recipient", { length: 42 }).$type<Address>().notNull(),
  type: swapType("type").notNull(),
});

// Default owner transaction columns
export const defaultOwnerTransactionColumns = <T extends string>(
  prefix: T,
) => ({
  ...defaultColumns(prefix),
  ...defaultTransactionTableColumns(),
  safeTxHash: varchar("safe_tx_hash", { length: 66 })
    .$type<TransactionHash>()
    .notNull()
    .unique(),
  nonce: integer("nonce").notNull(),
});

// This way we allow a user to reject a delegate transaction
export const delegateTxStatus = pgEnum("delegate_transaction_status", [
  "ACTIVE",
  "REJECTED",
]);

// Default delegate transaction columns
export const defaultDelegateTransactionColumns = <T extends string>(
  prefix: T,
) => ({
  ...defaultColumns(prefix),
  ...defaultTransactionTableColumns(),
  delegateTxHash: varchar("delegate_tx_hash", { length: 66 })
    .$type<TransactionHash>()
    .notNull()
    .unique(),
  transactionIndex: integer("transaction_index").notNull(),
  delegate: varchar("delegate", { length: 42 }).$type<Address>().notNull(),
  groupId: varchar("group_id", { length: 66 }).notNull(),
  status: delegateTxStatus("status"),
});

// Schema of the owner transfer table
export const ownerTransferIdPrefix = "otx";
export type OwnerTransferId = FountainId<typeof ownerTransferIdPrefix>;

export const ownerTransfers = pgTable("owner_transfers", {
  ...defaultOwnerTransactionColumns(ownerTransferIdPrefix),
  ...defaultTransferColumns(),
});

export const ownerTransferRelations = relations(
  ownerTransfers,
  ({ one, many }) => ({
    safe: one(safes, {
      fields: [ownerTransfers.safeId],
      references: [safes.id],
    }),
    createdBy: one(users, {
      fields: [ownerTransfers.createdBy],
      references: [users.id],
    }),
    signatures: many(signatures),
  }),
);

export const walletConnectTxIdPrefix = "wct";
export type WalletConnectTxId = FountainId<typeof walletConnectTxIdPrefix>;

export const walletConnectTxs = pgTable("wallet_connect_txs", {
  ...defaultOwnerTransactionColumns(walletConnectTxIdPrefix),
  userTitle: varchar("user_title", { length: 256 }).notNull(),
  userDescription: varchar("user_description", { length: 256 }),
  pairingTopic: varchar("pairing_topic", { length: 256 }).notNull(),
  topic: varchar("topic", { length: 256 }).notNull(),
  sourceName: varchar("source_name", { length: 256 }),
  requestPayload: json("request_payload").notNull(),
  eventId: varchar("event_id", { length: 256 }),
  gas: varchar("gas"),
});

export const walletConnectTxRelations = relations(
  walletConnectTxs,
  ({ one, many }) => ({
    safe: one(safes, {
      fields: [walletConnectTxs.safeId],
      references: [safes.id],
    }),
    createdBy: one(users, {
      fields: [walletConnectTxs.createdBy],
      references: [users.id],
    }),
    signatures: many(signatures),
  }),
);

// Schema for the owner swaps table
export const ownerSwapIdPrefix = "owx";
export type OwnerSwapId = FountainId<typeof ownerSwapIdPrefix>;

export const ownerSwaps = pgTable("owner_swaps", {
  ...defaultOwnerTransactionColumns(ownerSwapIdPrefix),
  ...defaultSwapColumns(),
});

export const ownerSwapRelations = relations(ownerSwaps, ({ one, many }) => ({
  safe: one(safes, {
    fields: [ownerSwaps.safeId],
    references: [safes.id],
  }),
  createdBy: one(users, {
    fields: [ownerSwaps.createdBy],
    references: [users.id],
  }),
  signatures: many(signatures),
}));

// Schema for the owner smart contract transaction table
export const ownerSmartContractTransactionIdPrefix = "osx";
export type OwnerSmartContractTransactionId = FountainId<
  typeof ownerSmartContractTransactionIdPrefix
>;

export const ownerSmartContractTransactions = pgTable(
  "owner_smart_contract_transactions",
  {
    ...defaultOwnerTransactionColumns(ownerSmartContractTransactionIdPrefix),
  },
);

export const ownerSmartContractTransactionRelations = relations(
  ownerSmartContractTransactions,
  ({ one, many }) => ({
    safe: one(safes, {
      fields: [ownerSmartContractTransactions.safeId],
      references: [safes.id],
    }),
    createdBy: one(users, {
      fields: [ownerSmartContractTransactions.createdBy],
      references: [users.id],
    }),
    signatures: many(signatures),
  }),
);

// Schema of the reject transaction table
export const rejectTransactionIdPrefix = "rtx";
export type RejectTransactionId = FountainId<typeof rejectTransactionIdPrefix>;

export const rejectTransactions = pgTable("reject_transactions", {
  ...defaultOwnerTransactionColumns(rejectTransactionIdPrefix),
});

export const rejectTransferRelations = relations(
  rejectTransactions,
  ({ one, many }) => ({
    safe: one(safes, {
      fields: [rejectTransactions.safeId],
      references: [safes.id],
    }),
    createdBy: one(users, {
      fields: [rejectTransactions.createdBy],
      references: [users.id],
    }),
    signatures: many(signatures),
  }),
);

// Schema of the update policy transaction table
export const policyUpdateTransactionIdPrefix = "ptx";
export type PolicyUpdateTransactionId = FountainId<
  typeof policyUpdateTransactionIdPrefix
>;

export const policyUpdateTransactions = pgTable("policy_update_transactions", {
  ...defaultOwnerTransactionColumns(policyUpdateTransactionIdPrefix),
});

export const policyUpdateTransactionRelations = relations(
  policyUpdateTransactions,
  ({ one, many }) => ({
    safe: one(safes, {
      fields: [policyUpdateTransactions.safeId],
      references: [safes.id],
    }),
    createdBy: one(users, {
      fields: [policyUpdateTransactions.createdBy],
      references: [users.id],
    }),
    signatures: many(signatures),
  }),
);

// Schema of the safe ownership update transaction table
export const safeOwnershipTransactionIdPrefix = "stx";
export type SafeOwnershipTransactionId = FountainId<
  typeof safeOwnershipTransactionIdPrefix
>;

export const safeOwnershipTransactions = pgTable(
  "safe_ownership_transactions",
  {
    ...defaultOwnerTransactionColumns(safeOwnershipTransactionIdPrefix),
    ownersToAdd: varchar("owners_to_add", { length: 42 })
      .array()
      .$type<Address[]>(),
    ownersToRemove: varchar("owners_to_remove", { length: 42 })
      .array()
      .$type<Address[]>(),
    newThreshold: integer("new_threshold"),
  },
);

export const safeOwnershipTransactionRelations = relations(
  safeOwnershipTransactions,
  ({ one, many }) => ({
    safe: one(safes, {
      fields: [safeOwnershipTransactions.safeId],
      references: [safes.id],
    }),
    createdBy: one(users, {
      fields: [safeOwnershipTransactions.createdBy],
      references: [users.id],
    }),
    signatures: many(signatures),
  }),
);

// Schema of the start automation transaction table
export const startAutomationTransactionIdPrefix = "atx";
export type StartAutomationTransactionId = FountainId<
  typeof startAutomationTransactionIdPrefix
>;

export const automationTxType = pgEnum("automation_tx_type", [
  "start",
  "cancel",
]);

export const startAutomationTransactions = pgTable(
  "start_automation_transactions",
  {
    ...defaultOwnerTransactionColumns(startAutomationTransactionIdPrefix),
    type: automationTxType("type").notNull(),
    /**
     * TaskId cannot be null when type is "cancel".
     * It is used to quickly fetch "cancel" transaction for given automation.
     */
    taskId: varchar("task_id", { length: 66 }).$type<`0x${string}`>(),
    name: varchar("name", { length: 256 }),
  },
);

export const startAutomationTransactionRelations = relations(
  startAutomationTransactions,
  ({ one, many }) => ({
    safe: one(safes, {
      fields: [startAutomationTransactions.safeId],
      references: [safes.id],
    }),
    createdBy: one(users, {
      fields: [startAutomationTransactions.createdBy],
      references: [users.id],
    }),
    signatures: many(signatures),
  }),
);

// Schema of the delegate transfer table
export const delegateTransferIdPrefix = "dtx";
export type DelegateTransferId = FountainId<typeof delegateTransferIdPrefix>;

export const delegateTransfers = pgTable("delegate_transfers", {
  ...defaultDelegateTransactionColumns(delegateTransferIdPrefix),
  ...defaultTransferColumns(),
});

export const delegateTransferRelations = relations(
  delegateTransfers,
  ({ one, many }) => ({
    safe: one(safes, {
      fields: [delegateTransfers.safeId],
      references: [safes.id],
    }),
    createdBy: one(users, {
      fields: [delegateTransfers.createdBy],
      references: [users.id],
    }),
    signatures: many(signatures),
  }),
);

// Schema of the delegate swap table
export const delegateSwapIdPrefix = "dwx";
export type DelegateSwapId = FountainId<typeof delegateSwapIdPrefix>;

export const delegateSwaps = pgTable("delegate_swaps", {
  ...defaultDelegateTransactionColumns(delegateSwapIdPrefix),
  ...defaultSwapColumns(),
});

export const delegateSwapRelations = relations(
  delegateSwaps,
  ({ one, many }) => ({
    safe: one(safes, {
      fields: [delegateSwaps.safeId],
      references: [safes.id],
    }),
    createdBy: one(users, {
      fields: [delegateSwaps.createdBy],
      references: [users.id],
    }),
    signatures: many(signatures),
  }),
);

// Schema of the delegate smart contract transaction table
export const delegateSmartContractTransactionIdPrefix = "dsx";
export type DelegateSmartContractTransactionId = FountainId<
  typeof delegateSmartContractTransactionIdPrefix
>;

export const delegateSmartContractTransactions = pgTable(
  "delegate_smart_contract_transactions",
  {
    ...defaultDelegateTransactionColumns(
      delegateSmartContractTransactionIdPrefix,
    ),
  },
);

export const delegateSmartContractTransactionRelations = relations(
  delegateSmartContractTransactions,
  ({ one, many }) => ({
    safe: one(safes, {
      fields: [delegateSmartContractTransactions.safeId],
      references: [safes.id],
    }),
    createdBy: one(users, {
      fields: [delegateSmartContractTransactions.createdBy],
      references: [users.id],
    }),
    signatures: many(signatures),
  }),
);

// All transaction tables
export const transactionTables = [
  ownerTransfers,
  ownerSwaps,
  ownerSmartContractTransactions,
  delegateTransfers,
  delegateSwaps,
  delegateSmartContractTransactions,
  rejectTransactions,
  policyUpdateTransactions,
  safeOwnershipTransactions,
  startAutomationTransactions,
  walletConnectTxs,
] as const;

// Dynanically filter all owner transaction tables
const ownerColumnKeys = R.keys(defaultOwnerTransactionColumns(""));
type OwnerTransactionTables = Filter<
  typeof transactionTables,
  WithKeys<(typeof ownerColumnKeys)[number]>
>;

export const ownerTransactionTables = transactionTables.filter((table) => {
  for (const key of ownerColumnKeys) {
    if (!(key in table)) return false;
  }
  return true;
}) as OwnerTransactionTables;

// Dynanically filter all delegate transaction tables
const delegateColumnKeys = R.keys(defaultDelegateTransactionColumns(""));
type DelegateTransactionTables = Filter<
  typeof transactionTables,
  WithKeys<(typeof delegateColumnKeys)[number]>
>;

export const delegateTransactionTables = transactionTables.filter((table) => {
  for (const key of delegateColumnKeys) {
    if (!(key in table)) return false;
  }
  return true;
}) as DelegateTransactionTables;
