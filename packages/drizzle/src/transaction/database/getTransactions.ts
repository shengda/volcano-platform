import { drizzle } from "../../database";
import { stringLiteral } from "../../database/helpers";
import {
  safes as safesTable,
  signatures as signaturesTable,
  SafeId,
  delegateTransfers,
  ownerTransfers,
  policyUpdateTransactions,
  rejectTransactions,
  safeOwnershipTransactions,
  OrganizationId,
  OwnerTransferId,
  DelegateTransferId,
  RejectTransactionId,
  PolicyUpdateTransactionId,
  SafeOwnershipTransactionId,
  startAutomationTransactions,
  StartAutomationTransactionId,
  OwnerSmartContractTransactionId,
  ownerSmartContractTransactions,
  DelegateSmartContractTransactionId,
  delegateSmartContractTransactions,
  ownerSwaps,
  OwnerSwapId,
  DelegateSwapId,
  delegateSwaps,
  SafeIntentId,
  safeIntents,
  SafeIntentGroupId,
  walletConnectTxs,
  WalletConnectTxId,
  intentStatus,
  automationTxType,
} from "../../database/schema";
import { isNotNullish } from "@fountain/common/src/Undefined";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { TransactionHash } from "@fountain/protocol-sdk/src/types/TransactionHash";
import {
  eq,
  and,
  inArray,
  getTableColumns,
  getTableName,
  SQL,
  sql,
} from "drizzle-orm";
import * as R from "remeda";

export type Transaction = Awaited<
  ReturnType<
    (typeof getTransactionsMapping)[keyof typeof getTransactionsMapping]
  >
>[number];
export type TransactionId = Transaction["id"];

export type OwnerTransaction = Awaited<
  ReturnType<
    (typeof getOwnerTransactionsMapping)[keyof typeof getOwnerTransactionsMapping]
  >
>[number];
export type OwnerTransactionId = OwnerTransaction["id"];

export type DelegateTransaction = Awaited<
  ReturnType<
    (typeof getDelegateTransactionsMapping)[keyof typeof getDelegateTransactionsMapping]
  >
>[number];
export type DelegateTransactionId = DelegateTransaction["id"];

type TransactionType =
  | "OwnerTransfer"
  | "DelegateTransfer"
  | "RejectTransaction"
  | "UpdatePolicyTransaction"
  | "SafeOwnershipUpdateTransaction"
  | "CreateAutomation"
  | "CancelAutomation"
  | "PauseAutomation"
  | "UnpauseAutomation"
  | "StartAutomationTransaction"
  | "WalletConnectTransaction";

export const getTransactions = async ({
  organizationId,
  safeId,
  confirmationMin,
  transactionTypes,
  automationTxTypes,
  chainId,
}: {
  organizationId: OrganizationId;
  safeId?: SafeId;
  confirmationMin?: number;
  transactionTypes?: TransactionType[];
  automationTxTypes?: (typeof automationTxType.enumValues)[number][];
  chainId?: ChainId;
}): Promise<Transaction[]> => {
  const transactionFunctions = isNotNullish(transactionTypes)
    ? Object.values(getTransactionsMapping).filter((func) =>
        transactionTypes.some((type) => func === getTransactionsMapping[type]),
      )
    : Object.values(getTransactionsMapping);
  const promises = transactionFunctions.map((func) =>
    func({
      organizationId,
      safeId,
      confirmationMin,
      chainId,
      automationTxTypes,
    }),
  );
  const results = await Promise.all(promises);
  return R.sortBy(results.flat(), R.prop("createdAt"));
};

export const getOwnerTransfers = ({
  organizationId,
  safeId,
  transactionId,
  safeTxHash,
  confirmationMin,
  chainId,
}: {
  organizationId?: OrganizationId;
  safeId?: SafeId;
  transactionId?: OwnerTransferId;
  safeTxHash?: TransactionHash;
  confirmationMin?: number;
  chainId?: ChainId;
}) => {
  const tableName = getTableName(ownerTransfers);
  const conditions: SQL<unknown>[] = [];
  const having: SQL<unknown>[] = [];
  if (isNotNullish(organizationId)) {
    conditions.push(eq(safesTable.organizationId, organizationId));
  }
  if (isNotNullish(safeId)) {
    conditions.push(eq(ownerTransfers.safeId, safeId));
  }
  if (isNotNullish(transactionId)) {
    conditions.push(eq(ownerTransfers.id, transactionId));
  }
  if (isNotNullish(safeTxHash)) {
    conditions.push(eq(ownerTransfers.safeTxHash, safeTxHash));
  }
  if (isNotNullish(chainId)) {
    conditions.push(sql`${safesTable.chainId} = ${chainId}`);
  }
  if (isNotNullish(confirmationMin) && confirmationMin > 0) {
    having.push(sql`COUNT(${signaturesTable.id}) >= ${confirmationMin}`);
  }

  return drizzle()
    .select({
      ...getTableColumns(ownerTransfers),
      safeAddress: safesTable.address,
      chainId: safesTable.chainId,
      organizationId: safesTable.organizationId,
      tableName: stringLiteral(tableName).as(tableName),
    })
    .from(ownerTransfers)
    .innerJoin(safesTable, eq(ownerTransfers.safeId, safesTable.id))
    .leftJoin(
      signaturesTable,
      eq(ownerTransfers.id, signaturesTable.ownerTransferId),
    )
    .where(and(...conditions))
    .having(and(...having))
    .groupBy(
      ownerTransfers.id,
      safesTable.address,
      safesTable.chainId,
      safesTable.organizationId,
    );
};

export const getOwnerSwaps = ({
  organizationId,
  safeId,
  transactionId,
  safeTxHash,
  confirmationMin,
  chainId,
}: {
  organizationId?: OrganizationId;
  safeId?: SafeId;
  transactionId?: OwnerSwapId;
  safeTxHash?: TransactionHash;
  confirmationMin?: number;
  chainId?: ChainId;
}) => {
  const tableName = getTableName(ownerSwaps);
  const conditions: SQL<unknown>[] = [];
  const having: SQL<unknown>[] = [];
  if (isNotNullish(organizationId)) {
    conditions.push(eq(safesTable.organizationId, organizationId));
  }
  if (isNotNullish(safeId)) {
    conditions.push(eq(ownerSwaps.safeId, safeId));
  }
  if (isNotNullish(transactionId)) {
    conditions.push(eq(ownerSwaps.id, transactionId));
  }
  if (isNotNullish(safeTxHash)) {
    conditions.push(eq(ownerSwaps.safeTxHash, safeTxHash));
  }
  if (isNotNullish(chainId)) {
    conditions.push(sql`${safesTable.chainId} = ${chainId}`);
  }
  if (isNotNullish(confirmationMin) && confirmationMin > 0) {
    having.push(sql`COUNT(${signaturesTable.id}) >= ${confirmationMin}`);
  }

  return drizzle()
    .select({
      ...getTableColumns(ownerSwaps),
      safeAddress: safesTable.address,
      chainId: safesTable.chainId,
      organizationId: safesTable.organizationId,
      tableName: stringLiteral(tableName).as(tableName),
    })
    .from(ownerSwaps)
    .innerJoin(safesTable, eq(ownerSwaps.safeId, safesTable.id))
    .leftJoin(signaturesTable, eq(ownerSwaps.id, signaturesTable.ownerSwapId))
    .where(and(...conditions))
    .having(and(...having))
    .groupBy(
      ownerSwaps.id,
      safesTable.address,
      safesTable.chainId,
      safesTable.organizationId,
    );
};

export const getOwnerSmartContractTransactions = ({
  organizationId,
  safeId,
  transactionId,
  safeTxHash,
  confirmationMin,
  chainId,
}: {
  organizationId?: OrganizationId;
  safeId?: SafeId;
  transactionId?: OwnerSmartContractTransactionId;
  safeTxHash?: TransactionHash;
  confirmationMin?: number;
  chainId?: ChainId;
}) => {
  const tableName = getTableName(ownerSmartContractTransactions);
  const conditions: SQL<unknown>[] = [];
  const having: SQL<unknown>[] = [];
  if (isNotNullish(organizationId)) {
    conditions.push(eq(safesTable.organizationId, organizationId));
  }
  if (isNotNullish(safeId)) {
    conditions.push(eq(ownerSmartContractTransactions.safeId, safeId));
  }
  if (isNotNullish(transactionId)) {
    conditions.push(eq(ownerSmartContractTransactions.id, transactionId));
  }
  if (isNotNullish(safeTxHash)) {
    conditions.push(eq(ownerSmartContractTransactions.safeTxHash, safeTxHash));
  }
  if (isNotNullish(chainId)) {
    conditions.push(sql`${safesTable.chainId} = ${chainId}`);
  }
  if (isNotNullish(confirmationMin) && confirmationMin > 0) {
    having.push(sql`COUNT(${signaturesTable.id}) >= ${confirmationMin}`);
  }

  return drizzle()
    .select({
      ...getTableColumns(ownerSmartContractTransactions),
      safeAddress: safesTable.address,
      chainId: safesTable.chainId,
      organizationId: safesTable.organizationId,
      tableName: stringLiteral(tableName).as(tableName),
    })
    .from(ownerSmartContractTransactions)
    .innerJoin(
      safesTable,
      eq(ownerSmartContractTransactions.safeId, safesTable.id),
    )
    .leftJoin(
      signaturesTable,
      eq(
        ownerSmartContractTransactions.id,
        signaturesTable.ownerSmartContractTransactionId,
      ),
    )
    .where(and(...conditions))
    .having(and(...having))
    .groupBy(
      ownerSmartContractTransactions.id,
      safesTable.address,
      safesTable.chainId,
      safesTable.organizationId,
    );
};

export const getDelegateTransfers = ({
  organizationId,
  safeId,
  transactionId,
  delegateTxHash,
  confirmationMin,
  chainId,
}: {
  organizationId?: OrganizationId;
  safeId?: SafeId;
  transactionId?: DelegateTransferId;
  delegateTxHash?: TransactionHash;
  confirmationMin?: number;
  chainId?: ChainId;
}) => {
  const tableName = getTableName(delegateTransfers);
  const conditions: SQL<unknown>[] = [];
  const having: SQL<unknown>[] = [];
  if (isNotNullish(organizationId)) {
    conditions.push(eq(safesTable.organizationId, organizationId));
  }
  if (isNotNullish(safeId)) {
    conditions.push(eq(delegateTransfers.safeId, safeId));
  }
  if (isNotNullish(transactionId)) {
    conditions.push(eq(delegateTransfers.id, transactionId));
  }
  if (isNotNullish(delegateTxHash)) {
    conditions.push(eq(delegateTransfers.delegateTxHash, delegateTxHash));
  }
  if (isNotNullish(chainId)) {
    conditions.push(sql`${safesTable.chainId} = ${chainId}`);
  }
  if (isNotNullish(confirmationMin) && confirmationMin > 0) {
    having.push(sql`COUNT(${signaturesTable.id}) >= ${confirmationMin}`);
  }
  return drizzle()
    .select({
      ...getTableColumns(delegateTransfers),
      safeAddress: safesTable.address,
      chainId: safesTable.chainId,
      organizationId: safesTable.organizationId,
      tableName: stringLiteral(tableName).as(tableName),
    })
    .from(delegateTransfers)
    .innerJoin(safesTable, eq(delegateTransfers.safeId, safesTable.id))
    .leftJoin(
      signaturesTable,
      eq(delegateTransfers.id, signaturesTable.delegateTransferId),
    )
    .where(and(...conditions))
    .having(and(...having))
    .groupBy(
      delegateTransfers.id,
      safesTable.address,
      safesTable.chainId,
      safesTable.organizationId,
    );
};

export const getDelegateSwaps = ({
  organizationId,
  safeId,
  transactionId,
  delegateTxHash,
  confirmationMin,
  chainId,
}: {
  organizationId?: OrganizationId;
  safeId?: SafeId;
  transactionId?: DelegateSwapId;
  delegateTxHash?: TransactionHash;
  confirmationMin?: number;
  chainId?: ChainId;
}) => {
  const tableName = getTableName(delegateSwaps);
  const conditions: SQL<unknown>[] = [];
  const having: SQL<unknown>[] = [];
  if (isNotNullish(organizationId)) {
    conditions.push(eq(safesTable.organizationId, organizationId));
  }
  if (isNotNullish(safeId)) {
    conditions.push(eq(delegateSwaps.safeId, safeId));
  }
  if (isNotNullish(transactionId)) {
    conditions.push(eq(delegateSwaps.id, transactionId));
  }
  if (isNotNullish(delegateTxHash)) {
    conditions.push(eq(delegateSwaps.delegateTxHash, delegateTxHash));
  }
  if (isNotNullish(chainId)) {
    conditions.push(sql`${safesTable.chainId} = ${chainId}`);
  }
  if (isNotNullish(confirmationMin) && confirmationMin > 0) {
    having.push(sql`COUNT(${signaturesTable.id}) >= ${confirmationMin}`);
  }
  return drizzle()
    .select({
      ...getTableColumns(delegateSwaps),
      safeAddress: safesTable.address,
      chainId: safesTable.chainId,
      organizationId: safesTable.organizationId,
      tableName: stringLiteral(tableName).as(tableName),
    })
    .from(delegateSwaps)
    .innerJoin(safesTable, eq(delegateSwaps.safeId, safesTable.id))
    .leftJoin(
      signaturesTable,
      eq(delegateSwaps.id, signaturesTable.delegateSwapId),
    )
    .where(and(...conditions))
    .having(and(...having))
    .groupBy(
      delegateSwaps.id,
      safesTable.address,
      safesTable.chainId,
      safesTable.organizationId,
    );
};

export const getDelegateSmartContractTransaction = ({
  organizationId,
  safeId,
  transactionId,
  delegateTxHash,
  confirmationMin,
  chainId,
}: {
  organizationId?: OrganizationId;
  safeId?: SafeId;
  transactionId?: DelegateSmartContractTransactionId;
  delegateTxHash?: TransactionHash;
  confirmationMin?: number;
  chainId?: ChainId;
}) => {
  const tableName = getTableName(delegateSmartContractTransactions);
  const conditions: SQL<unknown>[] = [];
  const having: SQL<unknown>[] = [];
  if (isNotNullish(organizationId)) {
    conditions.push(eq(safesTable.organizationId, organizationId));
  }
  if (isNotNullish(safeId)) {
    conditions.push(eq(delegateSmartContractTransactions.safeId, safeId));
  }
  if (isNotNullish(transactionId)) {
    conditions.push(eq(delegateSmartContractTransactions.id, transactionId));
  }
  if (isNotNullish(delegateTxHash)) {
    conditions.push(
      eq(delegateSmartContractTransactions.delegateTxHash, delegateTxHash),
    );
  }
  if (isNotNullish(chainId)) {
    conditions.push(sql`${safesTable.chainId} = ${chainId}`);
  }
  if (isNotNullish(confirmationMin) && confirmationMin > 0) {
    having.push(sql`COUNT(${signaturesTable.id}) >= ${confirmationMin}`);
  }
  return drizzle()
    .select({
      ...getTableColumns(delegateSmartContractTransactions),
      safeAddress: safesTable.address,
      chainId: safesTable.chainId,
      organizationId: safesTable.organizationId,
      tableName: stringLiteral(tableName).as(tableName),
    })
    .from(delegateSmartContractTransactions)
    .innerJoin(
      safesTable,
      eq(delegateSmartContractTransactions.safeId, safesTable.id),
    )
    .leftJoin(
      signaturesTable,
      eq(
        delegateSmartContractTransactions.id,
        signaturesTable.delegateSmartContractTransactionId,
      ),
    )
    .where(and(...conditions))
    .having(and(...having))
    .groupBy(
      delegateSmartContractTransactions.id,
      safesTable.address,
      safesTable.chainId,
      safesTable.organizationId,
    );
};

export const getRejectTransactions = ({
  organizationId,
  safeId,
  transactionId,
  safeTxHash,
  confirmationMin,
  chainId,
}: {
  organizationId?: OrganizationId;
  safeId?: SafeId;
  transactionId?: RejectTransactionId;
  safeTxHash?: TransactionHash;
  confirmationMin?: number;
  chainId?: ChainId;
}) => {
  const tableName = getTableName(rejectTransactions);
  const conditions: SQL<unknown>[] = [];
  const having: SQL<unknown>[] = [];
  if (isNotNullish(organizationId)) {
    conditions.push(eq(safesTable.organizationId, organizationId));
  }
  if (isNotNullish(safeId)) {
    conditions.push(eq(rejectTransactions.safeId, safeId));
  }
  if (isNotNullish(transactionId)) {
    conditions.push(eq(rejectTransactions.id, transactionId));
  }
  if (isNotNullish(safeTxHash)) {
    conditions.push(eq(rejectTransactions.safeTxHash, safeTxHash));
  }
  if (isNotNullish(chainId)) {
    conditions.push(sql`${safesTable.chainId} = ${chainId}`);
  }
  if (isNotNullish(confirmationMin) && confirmationMin > 0) {
    having.push(sql`COUNT(${signaturesTable.id}) >= ${confirmationMin}`);
  }
  return drizzle()
    .select({
      ...getTableColumns(rejectTransactions),
      safeAddress: safesTable.address,
      chainId: safesTable.chainId,
      organizationId: safesTable.organizationId,
      tableName: stringLiteral(tableName).as(tableName),
    })
    .from(rejectTransactions)
    .innerJoin(safesTable, eq(rejectTransactions.safeId, safesTable.id))
    .leftJoin(
      signaturesTable,
      eq(rejectTransactions.id, signaturesTable.rejectTransactionId),
    )
    .where(and(...conditions))
    .having(and(...having))
    .groupBy(
      rejectTransactions.id,
      safesTable.address,
      safesTable.chainId,
      safesTable.organizationId,
    );
};

export const getPolicyUpdateTransctions = ({
  organizationId,
  safeId,
  transactionId,
  safeTxHash,
  confirmationMin,
  chainId,
}: {
  organizationId?: OrganizationId;
  safeId?: SafeId;
  transactionId?: PolicyUpdateTransactionId;
  safeTxHash?: TransactionHash;
  confirmationMin?: number;
  chainId?: ChainId;
}) => {
  const tableName = getTableName(policyUpdateTransactions);
  const conditions: SQL<unknown>[] = [];
  const having: SQL<unknown>[] = [];
  if (isNotNullish(organizationId)) {
    conditions.push(eq(safesTable.organizationId, organizationId));
  }
  if (isNotNullish(safeId)) {
    conditions.push(eq(policyUpdateTransactions.safeId, safeId));
  }
  if (isNotNullish(transactionId)) {
    conditions.push(eq(policyUpdateTransactions.id, transactionId));
  }
  if (isNotNullish(safeTxHash)) {
    conditions.push(eq(policyUpdateTransactions.safeTxHash, safeTxHash));
  }
  if (isNotNullish(chainId)) {
    conditions.push(sql`${safesTable.chainId} = ${chainId}`);
  }
  if (isNotNullish(confirmationMin) && confirmationMin > 0) {
    having.push(sql`COUNT(${signaturesTable.id}) >= ${confirmationMin}`);
  }
  return drizzle()
    .select({
      ...getTableColumns(policyUpdateTransactions),
      safeAddress: safesTable.address,
      chainId: safesTable.chainId,
      organizationId: safesTable.organizationId,
      tableName: stringLiteral(tableName).as(tableName),
    })
    .from(policyUpdateTransactions)
    .innerJoin(safesTable, eq(policyUpdateTransactions.safeId, safesTable.id))
    .leftJoin(
      signaturesTable,
      eq(
        policyUpdateTransactions.id,
        signaturesTable.policyUpdateTransactionId,
      ),
    )
    .where(and(...conditions))
    .having(and(...having))
    .groupBy(
      policyUpdateTransactions.id,
      safesTable.address,
      safesTable.chainId,
      safesTable.organizationId,
    );
};

export const getSafeOwnershipTransactions = ({
  organizationId,
  safeId,
  transactionId,
  safeTxHash,
  confirmationMin,
  chainId,
}: {
  organizationId?: OrganizationId;
  safeId?: SafeId;
  transactionId?: SafeOwnershipTransactionId;
  safeTxHash?: TransactionHash;
  confirmationMin?: number;
  chainId?: ChainId;
}) => {
  const tableName = getTableName(safeOwnershipTransactions);
  const conditions: SQL<unknown>[] = [];
  const having: SQL<unknown>[] = [];
  if (isNotNullish(organizationId)) {
    conditions.push(eq(safesTable.organizationId, organizationId));
  }
  if (isNotNullish(safeId)) {
    conditions.push(eq(safeOwnershipTransactions.safeId, safeId));
  }
  if (isNotNullish(transactionId)) {
    conditions.push(eq(safeOwnershipTransactions.id, transactionId));
  }
  if (isNotNullish(safeTxHash)) {
    conditions.push(eq(safeOwnershipTransactions.safeTxHash, safeTxHash));
  }
  if (isNotNullish(chainId)) {
    conditions.push(sql`${safesTable.chainId} = ${chainId}`);
  }
  if (isNotNullish(confirmationMin) && confirmationMin > 0) {
    having.push(sql`COUNT(${signaturesTable.id}) >= ${confirmationMin}`);
  }
  return drizzle()
    .select({
      ...getTableColumns(safeOwnershipTransactions),
      safeAddress: safesTable.address,
      chainId: safesTable.chainId,
      organizationId: safesTable.organizationId,
      tableName: stringLiteral(tableName).as(tableName),
    })
    .from(safeOwnershipTransactions)
    .innerJoin(safesTable, eq(safeOwnershipTransactions.safeId, safesTable.id))
    .leftJoin(
      signaturesTable,
      eq(
        safeOwnershipTransactions.id,
        signaturesTable.safeOwnershipTransactionId,
      ),
    )
    .where(and(...conditions))
    .having(and(...having))
    .groupBy(
      safeOwnershipTransactions.id,
      safesTable.address,
      safesTable.chainId,
      safesTable.organizationId,
    );
};

export const getStartAutomationTransactions = ({
  organizationId,
  safeId,
  transactionId,
  safeTxHash,
  confirmationMin,
  chainId,
  automationTxTypes,
  taskId,
}: {
  organizationId?: OrganizationId;
  safeId?: SafeId;
  transactionId?: StartAutomationTransactionId;
  safeTxHash?: TransactionHash;
  confirmationMin?: number;
  chainId?: ChainId;
  automationTxTypes?: (typeof automationTxType.enumValues)[number][];
  taskId?: `0x${string}`;
}) => {
  const tableName = getTableName(startAutomationTransactions);
  const conditions: SQL<unknown>[] = [];
  const having: SQL<unknown>[] = [];
  if (isNotNullish(organizationId)) {
    conditions.push(eq(safesTable.organizationId, organizationId));
  }
  if (isNotNullish(safeId)) {
    conditions.push(eq(startAutomationTransactions.safeId, safeId));
  }
  if (isNotNullish(transactionId)) {
    conditions.push(eq(startAutomationTransactions.id, transactionId));
  }
  if (isNotNullish(safeTxHash)) {
    conditions.push(eq(startAutomationTransactions.safeTxHash, safeTxHash));
  }
  if (isNotNullish(chainId)) {
    conditions.push(sql`${safesTable.chainId} = ${chainId}`);
  }
  if (isNotNullish(automationTxTypes)) {
    conditions.push(
      inArray(startAutomationTransactions.type, automationTxTypes),
    );
  }
  if (isNotNullish(confirmationMin) && confirmationMin > 0) {
    having.push(sql`COUNT(${signaturesTable.id}) >= ${confirmationMin}`);
  }
  if (isNotNullish(taskId)) {
    conditions.push(eq(startAutomationTransactions.taskId, taskId));
  }

  return drizzle()
    .select({
      ...getTableColumns(startAutomationTransactions),
      safeAddress: safesTable.address,
      chainId: safesTable.chainId,
      organizationId: safesTable.organizationId,
      tableName: stringLiteral(tableName).as(tableName),
    })
    .from(startAutomationTransactions)
    .innerJoin(
      safesTable,
      eq(startAutomationTransactions.safeId, safesTable.id),
    )
    .leftJoin(
      signaturesTable,
      eq(
        startAutomationTransactions.id,
        signaturesTable.safeOwnershipTransactionId,
      ),
    )
    .where(and(...conditions))
    .having(and(...having))
    .groupBy(
      startAutomationTransactions.id,
      safesTable.address,
      safesTable.chainId,
      safesTable.organizationId,
    );
};

export const getWalletConnectTransactions = ({
  organizationId,
  safeId,
  transactionId,
  safeTxHash,
  confirmationMin,
  chainId,
}: {
  organizationId?: OrganizationId;
  safeId?: SafeId;
  transactionId?: WalletConnectTxId;
  safeTxHash?: TransactionHash;
  confirmationMin?: number;
  chainId?: ChainId;
}) => {
  const tableName = getTableName(walletConnectTxs);
  const conditions: SQL<unknown>[] = [];
  const having: SQL<unknown>[] = [];
  if (isNotNullish(organizationId)) {
    conditions.push(eq(safesTable.organizationId, organizationId));
  }
  if (isNotNullish(safeId)) {
    conditions.push(eq(walletConnectTxs.safeId, safeId));
  }
  if (isNotNullish(transactionId)) {
    conditions.push(eq(walletConnectTxs.id, transactionId));
  }
  if (isNotNullish(safeTxHash)) {
    conditions.push(eq(walletConnectTxs.safeTxHash, safeTxHash));
  }
  if (isNotNullish(chainId)) {
    conditions.push(sql`${safesTable.chainId} = ${chainId}`);
  }

  if (isNotNullish(confirmationMin) && confirmationMin > 0) {
    having.push(sql`COUNT(${signaturesTable.id}) >= ${confirmationMin}`);
  }

  return drizzle()
    .select({
      ...getTableColumns(walletConnectTxs),
      safeAddress: safesTable.address,
      chainId: safesTable.chainId,
      organizationId: safesTable.organizationId,
      tableName: stringLiteral(tableName).as(tableName),
    })
    .from(walletConnectTxs)
    .innerJoin(safesTable, eq(walletConnectTxs.safeId, safesTable.id))
    .leftJoin(
      signaturesTable,
      eq(walletConnectTxs.id, signaturesTable.walletConnectTxId),
    )
    .where(and(...conditions))
    .having(and(...having))
    .groupBy(
      walletConnectTxs.id,
      safesTable.address,
      safesTable.chainId,
      safesTable.organizationId,
    );
};

export const getSafeIntents = ({
  organizationId,
  safeIds,
  actionStatuses,
  safeIntentHash,
  id,
  chainId,
  groupId,
}: {
  organizationId?: OrganizationId;
  safeIds?: SafeId[];
  actionStatuses?: (typeof intentStatus.enumValues)[number][];
  safeIntentHash?: string;
  id?: SafeIntentId;
  chainId?: ChainId;
  groupId?: SafeIntentGroupId;
}) => {
  const tableName = getTableName(safeIntents);
  const conditions: SQL<unknown>[] = [];
  const having: SQL<unknown>[] = [];
  if (isNotNullish(organizationId)) {
    conditions.push(eq(safesTable.organizationId, organizationId));
  }
  if (isNotNullish(groupId)) {
    conditions.push(eq(safeIntents.groupId, groupId));
  }
  if (isNotNullish(actionStatuses)) {
    conditions.push(inArray(safeIntents.status, actionStatuses));
  }
  if (isNotNullish(safeIds)) {
    conditions.push(inArray(safeIntents.safeId, safeIds));
  }
  if (isNotNullish(id)) {
    conditions.push(eq(safeIntents.id, id));
  }
  if (isNotNullish(safeIntentHash)) {
    conditions.push(eq(safeIntents.safeIntentHash, safeIntentHash));
  }

  if (isNotNullish(chainId)) {
    conditions.push(sql`${safesTable.chainId} = ${chainId}`);
  }

  return drizzle()
    .select({
      ...getTableColumns(safeIntents),
      safeAddress: safesTable.address,
      chainId: safesTable.chainId,
      organizationId: safesTable.organizationId,
      tableName: stringLiteral(tableName).as(tableName),
    })
    .from(safeIntents)
    .innerJoin(safesTable, eq(safeIntents.safeId, safesTable.id))
    .where(and(...conditions))
    .having(and(...having))
    .groupBy(
      safeIntents.id,
      safesTable.address,
      safesTable.chainId,
      safesTable.organizationId,
    );
};

const getOwnerTransactionsMapping = {
  OwnerTransfer: getOwnerTransfers,
  OwnerSwap: getOwnerSwaps,
  OwnerSmartContractTransaction: getOwnerSmartContractTransactions,
  RejectTransaction: getRejectTransactions,
  UpdatePolicyTransaction: getPolicyUpdateTransctions,
  SafeOwnershipUpdateTransaction: getSafeOwnershipTransactions,
  StartAutomationTransaction: getStartAutomationTransactions,
  WalletConnectTransaction: getWalletConnectTransactions,
} as const;

const getDelegateTransactionsMapping = {
  DelegateTransfer: getDelegateTransfers,
  DelgateSwap: getDelegateSwaps,
  DelegateSmartContractTransaction: getDelegateSmartContractTransaction,
} as const;

const getTransactionsMapping = {
  ...getOwnerTransactionsMapping,
  ...getDelegateTransactionsMapping,
} as const;
