import {
  TransactionContext,
  mapTransaction,
} from "../../mapping/mapTransaction";
import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { getTransactionById } from "@fountain/drizzle/src/transaction/database/getTransactionById";
import { TransactionId } from "@fountain/drizzle/src/transaction/database/getTransactions";

export const transaction: NonNullable<QueryResolvers["transaction"]> = async (
  _parent,
  { transactionId },
  { authInfo },
) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");
  return getTransactionByIdGQL(transactionId, authInfo);
};

export const getTransactionByIdGQL = async (
  transactionId: TransactionId,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  authInfo: any,
) => {
  const tx = await getTransactionById(transactionId);
  assertOrganizationAccess(authInfo.user, tx.organizationId);
  // TODO: also check user permissions.

  const context = TransactionContext.make({
    tx: tx,
    safe: {
      address: tx.safeAddress,
      chainId: tx.chainId,
    },
    authUser: authInfo,
  });
  return mapTransaction({ tx, context });
};
