import { getSafeById } from "../../../safe/resolvers/Query/safe";
import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { FountainId } from "@fountain/common/src/FountainId";
import { drizzle } from "@fountain/drizzle";
import { safeIntentIdPrefix, safeIntents } from "@fountain/drizzle";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { getSafeIntents } from "@fountain/drizzle/src/transaction/database/getTransactions";
import { eq } from "drizzle-orm";

export const updateSafeIntent: NonNullable<
  MutationResolvers["updateSafeIntent"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user) {
    throw new Error("Unauthorized");
  }

  const { id, isForPlayground } = input;
  if (!FountainId.isFountainId(safeIntentIdPrefix, id)) {
    throw new Error("Invalid safe intent id");
  }
  const safeIntent = await getSafeIntents({
    id,
  });
  if (!safeIntent?.[0]) {
    throw new Error("Safe intent not found");
  }
  const dbSafe = await getSafeById(safeIntent[0].safeId);
  assertOrganizationAccess(authInfo.user, dbSafe.organizationId);

  const [updatedIntent] = await drizzle()
    .update(safeIntents)
    .set({ isForPlayground })
    .where(eq(safeIntents.id, id))
    .returning();

  if (!updatedIntent) {
    throw new Error("Failed to update safe intent");
  }

  return updatedIntent.id;
};
