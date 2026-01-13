import { mapRejectTransaction } from "../../mapping/mapRejectTransaction";
import { TransactionContext } from "../../mapping/mapTransaction";
import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { drizzle } from "@fountain/drizzle/src/database";
import { rejectTransactions } from "@fountain/drizzle/src/database/schema";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { getTransactionById } from "@fountain/drizzle/src/transaction/database/getTransactionById";
import { getRejectTransactions } from "@fountain/drizzle/src/transaction/database/getTransactions";
import {
  NO_SAFE_AT_ADDRESS,
  SafeCache,
  createSafeRejectTx,
} from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";

export const createRejectTransaction: NonNullable<
  MutationResolvers["createRejectTransaction"]
> = async (_parent, { transactionId }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  const rejectedTx = await getTransactionById(transactionId);
  assertOrganizationAccess(authInfo.user, rejectedTx.organizationId);
  // TODO: also check user permissions.

  const safeAddress = Address.ofString(rejectedTx.safeAddress);
  if (safeAddress === undefined) throw new Error("Invalid address");

  const chainId = rejectedTx.chainId;

  const safeSdk = await SafeCache.INSTANCE.getOrFetchSafe(chainId, safeAddress);
  if (safeSdk === NO_SAFE_AT_ADDRESS) {
    throw new Error(
      `Bad Request: No deployed safe found. ${JSON.stringify({
        safeAddress,
        chainId,
      })}`,
    );
  }

  if (!("nonce" in rejectedTx))
    throw new Error("Transaction is not an owner transaction");

  const rejectTx = await createSafeRejectTx(
    chainId,
    safeAddress,
    BigInt(rejectedTx.nonce),
  );

  const existingTx = await getRejectTransactions({
    organizationId: rejectedTx.organizationId,
    safeTxHash: rejectTx.hash,
  });
  if (existingTx[0]) {
    const context = TransactionContext.make({
      tx: { id: existingTx[0].id },
      safe: {
        address: safeAddress,
        chainId: chainId,
      },
      authUser: authInfo,
    });

    return mapRejectTransaction({ tx: existingTx[0], context: context });
  }

  const [rejectTransaction] = await drizzle()
    .insert(rejectTransactions)
    .values({
      createdBy: authInfo.user.id,
      safeId: rejectedTx.safeId,
      safeTxHash: rejectTx.hash,
      to: Address.ofStringOrThrow(rejectTx.tx.to),
      value: rejectTx.tx.value,
      data: rejectTx.tx.data,
      operation: rejectTx.tx.operation,
      nonce: rejectedTx.nonce,
    })
    .onConflictDoNothing()
    .returning();

  if (rejectTransaction === undefined) {
    throw new Error("Something went wrong when inserting a RejectTransaction");
  }

  const context = TransactionContext.make({
    tx: rejectTransaction,
    safe: {
      address: safeAddress,
      chainId: chainId,
    },
    authUser: authInfo,
  });

  return mapRejectTransaction({ tx: rejectTransaction, context: context });
};
