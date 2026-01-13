import type { MutationResolvers } from "../../../graphql/generated/types.generated";
import { getSafeById } from "../../../safe/resolvers/Query/safe";
import { requireNotNullish } from "@fountain/common/src/Undefined";
import { insertSafeIntent } from "@fountain/drizzle/src/transaction/database/insertTransactions";
import { getOrgWalletByAddress } from "@fountain/drizzle/src/wallet/database/getWallet";
import {
  getContractAddress,
  StaticIntentSafeIntentSchema,
} from "@fountain/protocol-sdk";
import { generateSafeIntentTxHash } from "@fountain/protocol-sdk/src/automations";

export const proposeSafeIntent: NonNullable<
  MutationResolvers["proposeSafeIntent"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user?.id) throw new Error("User not authenticated");
  const formedData = StaticIntentSafeIntentSchema.parse(
    JSON.parse(input.safeIntent),
  );

  const dbSafe = await getSafeById(input.safeId);
  const safeIntentHash = generateSafeIntentTxHash(
    {
      chainId: dbSafe.chainId,
      verifyingContract: getContractAddress(
        dbSafe.chainId,
        "intentActionManager",
      ),
    },
    formedData,
  );

  const ownerWallet = input.signerAddress
    ? requireNotNullish(
        await getOrgWalletByAddress(dbSafe.organizationId, input.signerAddress),
      )
    : undefined;

  // insert shit
  const result = await insertSafeIntent(
    {
      safeIntentHash,
      status: "PROPOSED",
      safeId: input.safeId,
      name: input.name,
      createdBy: authInfo.user.id,
      safeIntentJson: input.safeIntent,
      nonce: formedData.nonce,
      deadline: BigInt(formedData.deadline),
    },
    input.signerAddress && ownerWallet && input.signature
      ? {
          walletId: ownerWallet.id,
          signature: input.signature,
        }
      : undefined,
  );
  return result.id;
};
