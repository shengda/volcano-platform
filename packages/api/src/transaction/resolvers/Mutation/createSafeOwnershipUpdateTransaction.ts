import { getSafeById } from "../../../safe/resolvers/Query/safe";
import { mapSafeOwnershipUpdateTransaction } from "../../mapping/mapSafeOwnershipUpdateTransaction";
import { TransactionContext } from "../../mapping/mapTransaction";
import type {
  CreateSafeOwnershipUpdateTransactionInput,
  MutationResolvers,
} from "./../../../graphql/generated/types.generated";
import { PositiveInteger } from "@fountain/common/src/PositiveInteger";
import { isNotNullish, isNullish } from "@fountain/common/src/Undefined";
import { drizzle } from "@fountain/drizzle/src/database";
import { safeOwnershipTransactions } from "@fountain/drizzle/src/database/schema";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { getSafeOwnershipTransactions } from "@fountain/drizzle/src/transaction/database/getTransactions";
import { suggestNextOwnerNonce } from "@fountain/drizzle/src/transaction/util/suggestNextOwnerNonce";
import { NO_SAFE_AT_ADDRESS, SafeCache } from "@fountain/protocol-sdk";
import {
  NO_OP,
  SafeOwnershipUpdateOperation,
  createSafeOwnershipUpdateTx,
} from "@fountain/protocol-sdk";
import { TypedSafe } from "@fountain/protocol-sdk/src/safe/typed_safe";
import { Address } from "@fountain/protocol-sdk/src/types/Address";

export const createSafeOwnershipUpdateTransaction: NonNullable<
  MutationResolvers["createSafeOwnershipUpdateTransaction"]
> = async (_parent, { input }, { authInfo }) => {
  //
  // Authenticate request
  //
  if (isNullish(authInfo?.user)) throw new Error("Unauthorized");

  const dbSafe = await getSafeById(input.safeId);
  assertOrganizationAccess(authInfo.user, dbSafe.organizationId);

  //
  // Validate inputs
  //
  const safeAddress = Address.ofString(dbSafe.address);
  if (safeAddress === undefined) {
    throw new Error(
      `Internal Server Error: Invalid address for safe. ${JSON.stringify({
        safeId: input.safeId,
        safeAddress,
      })}`,
    );
  }
  const chainId = dbSafe.chainId;

  const safeSdk = await SafeCache.INSTANCE.getOrFetchSafe(chainId, safeAddress);
  if (safeSdk === NO_SAFE_AT_ADDRESS) {
    throw new Error(
      `Bad Request: No deployed safe found. ${JSON.stringify({
        safeAddress,
        chainId,
      })}`,
    );
  }
  const safe = new TypedSafe(safeAddress, chainId, safeSdk);

  const nonce = await suggestNextOwnerNonce({
    safe,
    requestedNonce: input.nonce ?? undefined,
    safeId: input.safeId,
  });

  const operation = operationOfInput(input);
  if (typeof operation === "string") throw new Error(operation);

  //
  // Create the transaction
  //
  const tx = await createSafeOwnershipUpdateTx({
    chainId,
    safeAddress,
    operation,
    options: { nonce },
  });
  if (tx === NO_OP) {
    throw new Error(
      "Unprocessable Content: " +
        "Requested ownership changes would not " +
        "change the safe threshold or owners.",
    );
  }

  const existingTx = await getSafeOwnershipTransactions({
    organizationId: dbSafe.organizationId,
    safeTxHash: tx.safeTxHash,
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

    return mapSafeOwnershipUpdateTransaction({
      tx: existingTx[0],
      context: context,
    });
  }

  //
  // Write the transaction to the database
  //
  const [safeOwnershipTransaction] = await drizzle()
    .insert(safeOwnershipTransactions)
    .values({
      createdBy: authInfo.user.id,
      safeId: dbSafe.id,
      safeTxHash: tx.safeTxHash,
      to: Address.ofStringOrThrow(tx.safeTx.data.to),
      value: tx.safeTx.data.value,
      data: tx.safeTx.data.data,
      operation: tx.safeTx.data.operation,
      nonce: nonce,
    })
    .onConflictDoNothing()
    .returning();

  if (safeOwnershipTransaction === undefined) {
    throw new Error("Internal Server Error: Could not insert transaction.");
  }

  //
  // Decode written transaction, and return it
  //
  const context = TransactionContext.make({
    tx: safeOwnershipTransaction,
    safe: {
      address: safeAddress,
      chainId: chainId,
    },
    authUser: authInfo,
  });

  return mapSafeOwnershipUpdateTransaction({
    tx: safeOwnershipTransaction,
    context: context,
  });
};

function operationOfInput(
  input: CreateSafeOwnershipUpdateTransactionInput,
): SafeOwnershipUpdateOperation | string {
  if (
    isNotNullish(input.newThreshold) &&
    isNullish(input.ownersToAdd) &&
    isNullish(input.ownersToRemove)
  ) {
    const newThreshold = PositiveInteger.ofNumber(input.newThreshold);
    if (newThreshold === undefined) {
      return "Bad request: `newThreshold` must be a positive number.";
    }

    return { kind: "SetThreshold", newThreshold };
  }

  if (
    isNullish(input.newThreshold) &&
    (isNotNullish(input.ownersToAdd) || isNotNullish(input.ownersToRemove))
  ) {
    if (isNotNullish(input.ownersToAdd) && input.ownersToAdd.length === 0) {
      return "Bad request: If set, `ownersToAdd` must not be empty.";
    }

    if (
      isNotNullish(input.ownersToRemove) &&
      input.ownersToRemove.length === 0
    ) {
      return "Bad request: If set, `ownersToRemove` must not be empty.";
    }

    return {
      kind: "SetOwners",
      addOwners: new Set(input.ownersToAdd ?? []),
      removeOwners: new Set(input.ownersToRemove ?? []),
    };
  }

  if (
    isNotNullish(input.newThreshold) &&
    (isNotNullish(input.ownersToAdd) || isNotNullish(input.ownersToRemove))
  ) {
    if (isNotNullish(input.ownersToAdd) && input.ownersToAdd.length === 0) {
      return "Bad request: If set, `ownersToAdd` must not be empty.";
    }

    if (
      isNotNullish(input.ownersToRemove) &&
      input.ownersToRemove.length === 0
    ) {
      return "Bad request: If set, `ownersToRemove` must not be empty.";
    }

    const newThreshold = PositiveInteger.ofNumber(input.newThreshold);
    if (newThreshold === undefined) {
      return "Bad request: `newThreshold` must be a positive number.";
    }

    return {
      kind: "SetOwnersAndThreshold",
      addOwners: new Set(input.ownersToAdd ?? []),
      removeOwners: new Set(input.ownersToRemove ?? []),
      newThreshold,
    };
  }

  return (
    "Bad Request: " +
    "Either `newThreshold` must be set, " +
    "or one of `ownersToAdd` or `ownersToRemove` must be set."
  );
}
