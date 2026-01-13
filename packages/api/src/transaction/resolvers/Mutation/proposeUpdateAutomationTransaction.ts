import { getSafeById } from "../../../safe/resolvers/Query/safe";
import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { FountainId } from "@fountain/common/src/FountainId";
import { startAutomationTransactionIdPrefix } from "@fountain/drizzle";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { updateStartAutomationTransaction } from "@fountain/drizzle/src/transaction/database/updateStartAutomationTransaction";
import { createSafeTx, NO_SAFE_AT_ADDRESS } from "@fountain/protocol-sdk";
import { SafeCache } from "@fountain/protocol-sdk";
import { TypedSafe } from "@fountain/protocol-sdk/src/safe/typed_safe";
import { Address } from "@fountain/protocol-sdk/src/types/Address";

export const proposeUpdateAutomationTransaction: NonNullable<
  MutationResolvers["proposeUpdateAutomationTransaction"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  const dbSafe = await getSafeById(input.safeId);
  assertOrganizationAccess(authInfo.user, dbSafe.organizationId);

  const safeAddress = Address.ofString(dbSafe.address);
  if (!safeAddress) throw new Error("Invalid address");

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
  const typedSafe = new TypedSafe(safeAddress, chainId, safeSdk);
  const onChainNonce = await typedSafe.safe.getNonce();
  if (input.nonce < onChainNonce) throw new Error("Invalid nonce");

  const { safeTxHash } = await createSafeTx(chainId, safeAddress, {
    to: input.txData.to,
    value: input.txData.value.toString(),
    data: input.txData.data,
    operation: input.txData.operation,
    nonce: input.nonce,
  });

  if (
    !FountainId.isFountainId(
      startAutomationTransactionIdPrefix,
      input.transactionId,
    )
  ) {
    throw new Error("Invalid transaction ID");
  }

  const automationTransaction = await updateStartAutomationTransaction({
    transactionId: input.transactionId,
    txData: {
      to: input.txData.to,
      value: input.txData.value.toString(),
      data: input.txData.data,
      operation: input.txData.operation,
    },
    nonce: input.nonce,
    taskId: input.taskId,
    safeTxHash,
  });

  return { transactionId: automationTransaction.id };
};
