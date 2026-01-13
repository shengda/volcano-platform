import type { QueryResolvers } from "../../../graphql/generated/types.generated";
import { getSafeById, mapSafe } from "../../../safe/resolvers/Query/safe";
import { mapSafeIntent } from "../../mapping/mapSafeIntent";
import { FountainId } from "@fountain/common/src/FountainId";
import { requireNotNullish } from "@fountain/common/src/Undefined";
import { SafeIntentId, safeIntentIdPrefix } from "@fountain/drizzle";
import { getSignatures } from "@fountain/drizzle/src/transaction/database/getSignatures";
import { getSafeIntents } from "@fountain/drizzle/src/transaction/database/getTransactions";
import { getUser } from "@fountain/drizzle/src/user/database/getUser";

export const safeIntent: NonNullable<QueryResolvers["safeIntent"]> = async (
  _parent,
  { id },
  { authInfo },
) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  if (!FountainId.isFountainId(safeIntentIdPrefix, id)) {
    throw new Error("Invalid webhook trigger ID");
  }
  return await getSafeIntentByIdGQL(id);
};

export const getSafeIntentByIdGQL = async (id: SafeIntentId) => {
  const txs = await getSafeIntents({
    id,
  });
  if (!txs?.length || !txs[0]) {
    throw new Error("Couldn't find webhook trigger by id");
  }
  const tx = txs[0];
  const signatures = await getSignatures({ transactionId: tx.id });

  const safe = await getSafeById(tx.safeId);

  const createdBy = await getUser(tx.createdBy);

  return await mapSafeIntent({
    tx,
    safe: mapSafe(safe),
    createdBy: requireNotNullish(createdBy),
    signatures,
  });
};
