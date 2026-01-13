import type { QueryResolvers } from "../../../graphql/generated/types.generated";
import { getSafeById, mapSafe } from "../../../safe/resolvers/Query/safe";
import { mapSafeIntent } from "../../mapping/mapSafeIntent";
import { FountainId } from "@fountain/common/src/FountainId";
import { requireNotNullish } from "@fountain/common/src/Undefined";
import { safeIntentsGroupIdPrefix } from "@fountain/drizzle";
import { getSignatures } from "@fountain/drizzle/src/transaction/database/getSignatures";
import { getSafeIntents } from "@fountain/drizzle/src/transaction/database/getTransactions";
import { getUser } from "@fountain/drizzle/src/user/database/getUser";

export const safeIntentGroup: NonNullable<
  QueryResolvers["safeIntentGroup"]
> = async (_parent, { id }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  if (!FountainId.isFountainId(safeIntentsGroupIdPrefix, id)) {
    throw new Error("Invalid webhook trigger ID");
  }

  const rawIntents = await getSafeIntents({
    groupId: id,
  });

  if (!rawIntents?.[0]) return null;

  // we assume for now that all intents in the group are for the same safe and were created by the same user
  const safe = await getSafeById(rawIntents[0].safeId);
  const createdBy = await getUser(rawIntents[0].createdBy);

  const intents = await Promise.all(
    rawIntents.map(async (tx) => {
      const signatures = await getSignatures({ transactionId: tx.id });

      return await mapSafeIntent({
        tx,
        safe: mapSafe(safe),
        createdBy: requireNotNullish(createdBy),
        signatures,
      });
    }),
  );

  return {
    id,
    safeIntents: intents,
  };
};
