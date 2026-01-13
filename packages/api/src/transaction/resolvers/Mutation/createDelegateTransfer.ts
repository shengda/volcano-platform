import { getSafeById } from "../../../safe/resolvers/Query/safe";
import { mapDelegateTransfer } from "../../mapping/mapDelegateTransfer";
import { TransactionContext } from "../../mapping/mapTransaction";
import { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { drizzle } from "@fountain/drizzle/src/database";
import { delegateTransfers } from "@fountain/drizzle/src/database/schema";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { getSafeByAddress } from "@fountain/drizzle/src/safe/database/getSafeByAddress";
import { getNextTransactionIndex } from "@fountain/drizzle/src/transaction/database/getNextTransactionIndex";
import { getDelegateTransfers } from "@fountain/drizzle/src/transaction/database/getTransactions";
import { getRecommendedTransferPolicy } from "@fountain/drizzle/src/transaction/util/getRecommendedPolicy";
import { getOrgWalletByAddress } from "@fountain/drizzle/src/wallet/database/getWallet";
import {
  SafeCache,
  NO_SAFE_AT_ADDRESS,
  createDelegateTransferTx,
} from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";

export const createDelegateTransfer: NonNullable<
  MutationResolvers["createDelegateTransfer"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  const dbSafe = await getSafeById(input.safeId);
  assertOrganizationAccess(authInfo.user, dbSafe.organizationId);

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

  const safeInstance = await SafeCache.INSTANCE.getOrFetchSafe(
    chainId,
    safeAddress,
  );
  if (safeInstance === NO_SAFE_AT_ADDRESS) {
    throw new Error("No safe found at address");
  }

  const transactionIndex = await getNextTransactionIndex({
    safeId: dbSafe.id,
    delegate: input.delegateAddress,
  });

  const policy = await getRecommendedTransferPolicy({
    chainId: chainId,
    safeAddress: safeAddress,
    delegateAddress: input.delegateAddress,
    tokenAddress: input.contractAddress,
    toAddress: input.toAddress,
    spendAmount: input.amount,
  });

  if (policy === undefined) {
    throw new Error("No policy rule found for the delegate");
  }

  const transfer = createDelegateTransferTx({
    chainId: chainId,
    safeAddress: safeAddress,
    groupId: policy.recommendedPolicy.groupId,
    delegateAddress: input.delegateAddress,
    tokenAddress: input.contractAddress,
    toAddress: input.toAddress,
    amount: input.amount,
    transactionIndex: BigInt(transactionIndex),
  });

  const existingTx = await getDelegateTransfers({
    organizationId: dbSafe.organizationId,
    delegateTxHash: transfer.delegateTxHash,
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

    return mapDelegateTransfer({ tx: existingTx[0], context: context });
  }

  const [delegateTransfer] = await drizzle()
    .insert(delegateTransfers)
    .values({
      createdBy: authInfo.user.id,
      safeId: dbSafe.id,
      to: Address.ofStringOrThrow(transfer.delegateTx.to),
      value: transfer.delegateTx.value,
      data: transfer.delegateTx.data,
      operation: transfer.delegateTx.operation,
      delegateTxHash: transfer.delegateTxHash,
      transactionIndex: transactionIndex,
      delegate: input.delegateAddress,
      groupId: policy.recommendedPolicy.groupId,
      tokenAddress: input.contractAddress,
      toAddress: input.toAddress,
      amount: input.amount,
    })
    .onConflictDoNothing()
    .returning();

  if (delegateTransfer === undefined) {
    throw new Error(
      "Something went wrong when inserting a TransferTransaction",
    );
  }

  const context = TransactionContext.make({
    tx: delegateTransfer,
    safe: {
      address: safeAddress,
      chainId: chainId,
    },
    authUser: authInfo,
  });

  return mapDelegateTransfer({
    tx: delegateTransfer,
    context: context,
  });
};
