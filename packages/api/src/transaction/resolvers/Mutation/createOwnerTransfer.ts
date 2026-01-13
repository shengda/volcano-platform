import { getSafeById } from "../../../safe/resolvers/Query/safe";
import { mapOwnerTransfer } from "../../mapping/mapOwnerTransfer";
import { TransactionContext } from "../../mapping/mapTransaction";
import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { drizzle } from "@fountain/drizzle/src/database";
import { ownerTransfers } from "@fountain/drizzle/src/database/schema";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { getSafeByAddress } from "@fountain/drizzle/src/safe/database/getSafeByAddress";
import { getOwnerTransfers } from "@fountain/drizzle/src/transaction/database/getTransactions";
import { suggestNextOwnerNonce } from "@fountain/drizzle/src/transaction/util/suggestNextOwnerNonce";
import { getOrgWalletByAddress } from "@fountain/drizzle/src/wallet/database/getWallet";
import {
  NO_SAFE_AT_ADDRESS,
  SafeCache,
  createOwnerTransferTx,
} from "@fountain/protocol-sdk";
import { TypedSafe } from "@fountain/protocol-sdk/src/safe/typed_safe";
import { Address } from "@fountain/protocol-sdk/src/types/Address";

export const createOwnerTransfer: NonNullable<
  MutationResolvers["createOwnerTransfer"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  const dbSafe = await getSafeById(input.safeId);
  assertOrganizationAccess(authInfo.user, dbSafe.organizationId);
  // TODO: also check user permissions.

  const wallet = await getOrgWalletByAddress(
    dbSafe.organizationId,
    input.toAddress,
  );
  if (!wallet) {
    const safe = await getSafeByAddress(input.toAddress, dbSafe.organizationId);
    if (!safe) throw new Error("Wallet not found");
  }

  const safeAddress = Address.ofString(dbSafe.address);
  if (safeAddress === undefined) throw new Error("Invalid address");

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
    safe: safe,
    safeId: dbSafe.id,
    requestedNonce: input.nonce ?? undefined,
  });

  const transfer = await createOwnerTransferTx({
    chainId: chainId,
    safeAddress: safeAddress,
    tokenAddress: input.contractAddress,
    toAddress: input.toAddress,
    amount: input.amount,
    nonce: BigInt(nonce),
  });

  const existingTx = await getOwnerTransfers({
    organizationId: dbSafe.organizationId,
    safeTxHash: transfer.safeTxHash,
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

    return mapOwnerTransfer({
      tx: existingTx[0],
      context: context,
    });
  }

  const [ownerTransfer] = await drizzle()
    .insert(ownerTransfers)
    .values({
      createdBy: authInfo.user.id,
      safeId: dbSafe.id,
      safeTxHash: transfer.safeTxHash,
      to: Address.ofStringOrThrow(transfer.safeTx.data.to),
      value: transfer.safeTx.data.value,
      data: transfer.safeTx.data.data,
      operation: transfer.safeTx.data.operation,
      nonce: nonce,
      tokenAddress: input.contractAddress,
      toAddress: input.toAddress,
      amount: input.amount,
    })
    .onConflictDoNothing()
    .returning();

  if (ownerTransfer === undefined) {
    throw new Error(
      "Something went wrong when inserting a TransferTransaction",
    );
  }

  const context = TransactionContext.make({
    tx: ownerTransfer,
    safe: {
      address: safeAddress,
      chainId: chainId,
    },
    authUser: authInfo,
  });

  return mapOwnerTransfer({
    tx: ownerTransfer,
    context: context,
  });
};
