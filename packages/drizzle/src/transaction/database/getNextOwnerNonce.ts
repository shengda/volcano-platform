import { drizzle } from "../../database";
import { stringLiteral } from "../../database/helpers";
import { SafeId } from "../../database/schema";
import { ownerTransactionTables } from "./schema";
import { eq, getTableName, max } from "drizzle-orm";

type OwnerTransactionTable = (typeof ownerTransactionTables)[number];

export const getNextOwnerNonce = async (safeId: SafeId): Promise<number> => {
  const ownerTransactionsUnion = getOwnerTransactionsUnion(safeId);
  const maxNonce = await drizzle()
    .select({
      nonce: max(ownerTransactionsUnion.nonce),
    })
    .from(ownerTransactionsUnion)
    .then((rows) => {
      const row = rows[0];
      return row?.nonce ?? -1;
    });
  return maxNonce + 1;
};

const getOwnerTransactionsUnion = (safeId: SafeId) => {
  const [firstTable, ...restTables] = ownerTransactionTables;
  return restTables
    .reduce(
      (query, table) => query.union(buildQuery(table, safeId)),
      buildQuery(firstTable, safeId).$dynamic(),
    )
    .as("owner_transactions_union");
};

const buildQuery = (table: OwnerTransactionTable, safeId: SafeId) => {
  return drizzle()
    .select({
      id: table.id,
      nonce: table.nonce,
      tableName: stringLiteral(getTableName(table)),
    })
    .from(table)
    .where(eq(table.safeId, safeId));
};
