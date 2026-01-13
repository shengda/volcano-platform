import { mapDelegateSmartContractTransaction } from "../../mapping/mapDelegateSmartContractTransaction";
import { mapDelegateSwap } from "../../mapping/mapDelegateSwap";
import { mapDelegateTransfer } from "../../mapping/mapDelegateTransfer";
import { TransactionContext } from "../../mapping/mapTransaction";
import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import {
  drizzle,
  delegateSmartContractTransactions,
  delegateTransfers,
  delegateSwaps,
} from "@fountain/drizzle";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { getTransactionById } from "@fountain/drizzle/src/transaction/database/getTransactionById";
import { eq } from "drizzle-orm";

export const rejectDelegateTransaction: NonNullable<
  MutationResolvers["rejectDelegateTransaction"]
> = async (_parent, { transactionId }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthorized");

  const transaction = await getTransactionById(transactionId);
  assertOrganizationAccess(authInfo.user, transaction.organizationId);

  const context = TransactionContext.make({
    tx: transaction,
    safe: {
      address: transaction.safeAddress,
      chainId: transaction.chainId,
    },
    authUser: authInfo,
  });

  if (transaction.tableName === "delegate_transfers") {
    const [tx] = await drizzle()
      .update(delegateTransfers)
      .set({ status: "REJECTED" })
      .where(eq(delegateTransfers.id, transaction.id))
      .returning();
    if (!tx) throw new Error("Transaction not found");

    return mapDelegateTransfer({
      tx: tx,
      context,
    });
  } else if (transaction.tableName === "delegate_smart_contract_transactions") {
    const [tx] = await drizzle()
      .update(delegateSmartContractTransactions)
      .set({ status: "REJECTED" })
      .where(eq(delegateSmartContractTransactions.id, transaction.id))
      .returning();
    if (!tx) throw new Error("Transaction not found");

    return mapDelegateSmartContractTransaction({
      tx: tx,
      context,
    });
  } else if (transaction.tableName === "delegate_swaps") {
    const [tx] = await drizzle()
      .update(delegateSwaps)
      .set({ status: "REJECTED" })
      .where(eq(delegateSwaps.id, transaction.id))
      .returning();
    if (!tx) throw new Error("Transaction not found");

    return mapDelegateSwap({
      tx: tx,
      context,
    });
  } else
    throw new Error(
      "Invalid transaction type. It must be a delegate transaction.",
    );
};
