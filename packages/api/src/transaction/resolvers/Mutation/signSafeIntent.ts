import type { MutationResolvers } from "../../../graphql/generated/types.generated";
import { getSafeById } from "../../../safe/resolvers/Query/safe";
import { requireNotNullish } from "@fountain/common/src/Undefined";
import { drizzle } from "@fountain/drizzle";
import { signatures, safeIntents } from "@fountain/drizzle";
import { getOrgWalletByAddress } from "@fountain/drizzle/src/wallet/database/getWallet";
import { eq } from "drizzle-orm";

export const signSafeIntent: NonNullable<
  MutationResolvers["signSafeIntent"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user?.id) throw new Error("User not authenticated");
  const safeIntentHash = input.safeIntentHash;
  const entry = await drizzle().query.safeIntents.findFirst({
    where: eq(safeIntents.safeIntentHash, safeIntentHash),
  });
  if (!entry) throw new Error("Could not find User Action for safeIntentHash");
  const dbSafe = await getSafeById(input.safeId);
  const ownerWallet = requireNotNullish(
    await getOrgWalletByAddress(dbSafe.organizationId, input.signerAddress),
  );
  const signature = {
    walletId: ownerWallet.id,
    signature: input.signature,
  };

  await drizzle().transaction(async (tx) => {
    const [confirmation] = await tx
      .insert(signatures)
      .values({ ...signature, safeIntentId: entry.id })
      .onConflictDoNothing()
      .returning();

    if (confirmation === undefined) {
      throw new Error("Failed to add signature");
    }
  });
  return true;
};
