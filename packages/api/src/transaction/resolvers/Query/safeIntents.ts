import { getSafeById, mapSafe } from "../../../safe/resolvers/Query/safe";
import { mapSafeIntent } from "../../mapping/mapSafeIntent";
import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { requireNotNullish } from "@fountain/common/src/Undefined";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { getSignatures } from "@fountain/drizzle/src/transaction/database/getSignatures";
import { getSafeIntents } from "@fountain/drizzle/src/transaction/database/getTransactions";
import { getUser } from "@fountain/drizzle/src/user/database/getUser";

export const safeIntents: NonNullable<QueryResolvers["safeIntents"]> = async (
  _parent,
  { input },
  { authInfo },
) => {
  if (!authInfo || !authInfo.user) throw new Error("Unauthenticated");

  assertOrganizationAccess(authInfo.user, input.organizationId);

  const intents = await getSafeIntents({
    organizationId: input.organizationId,
    safeIds: input.safeIds ?? undefined,
    actionStatuses: input.actionStatuses ?? undefined,
  });
  return intents.map(async (intent) => {
    // TODO: this is a n+1 query, we should batch this.
    const safe = mapSafe(await getSafeById(intent.safeId));
    const createdBy = await getUser(intent.createdBy);
    const signatures = await getSignatures({ transactionId: intent.id });
    return mapSafeIntent({
      tx: intent,
      safe,
      createdBy: requireNotNullish(createdBy),
      signatures,
    });
  });
};
