import { drizzle } from "../../database";
import { stringLiteral } from "../../database/helpers";
import { SafeId } from "../../database/schema";
import { delegateTransactionTables } from "./schema";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { eq, getTableName, max, and } from "drizzle-orm";

type DelegateTransactionTable = (typeof delegateTransactionTables)[number];

export const getNextTransactionIndex = async ({
  safeId,
  delegate,
}: {
  safeId: SafeId;
  delegate: Address;
}): Promise<number> => {
  const delegateTransactionsUnion = getDelegateTransactionsUnion({
    safeId,
    delegate,
  });
  const maxTxIndex = await drizzle()
    .select({
      transactionIndex: max(delegateTransactionsUnion.transactionIndex),
    })
    .from(delegateTransactionsUnion)
    .then((rows) => {
      const row = rows[0];
      return row?.transactionIndex ?? -1;
    });
  return maxTxIndex + 1;
};

const getDelegateTransactionsUnion = ({
  safeId,
  delegate,
}: {
  safeId: SafeId;
  delegate: Address;
}) => {
  const [firstTable, ...restTables] = delegateTransactionTables;
  return restTables
    .reduce(
      (query, table) => query.union(buildQuery({ table, safeId, delegate })),
      buildQuery({ table: firstTable, safeId, delegate }).$dynamic(),
    )
    .as("delegate_transactions_union");
};

const buildQuery = ({
  table,
  safeId,
  delegate,
}: {
  table: DelegateTransactionTable;
  safeId: SafeId;
  delegate: Address;
}) => {
  return drizzle()
    .select({
      id: table.id,
      transactionIndex: table.transactionIndex,
      tableName: stringLiteral(getTableName(table)),
    })
    .from(table)
    .where(and(eq(table.safeId, safeId), eq(table.delegate, delegate)));
};
