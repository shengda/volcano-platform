import type { MutationResolvers } from "../../../graphql/generated/types.generated";
import { getSafeById } from "../../../safe/resolvers/Query/safe";
import {
  SafeId,
  SafeIntentGroupId,
  UserId,
} from "@fountain/drizzle/src/database/schema";
import {
  insertSafeIntentGroup,
  insertSafeIntents,
} from "@fountain/drizzle/src/transaction/database/insertTransactions";
import {
  getContractAddress,
  StaticIntentSafeIntentSchema,
} from "@fountain/protocol-sdk";
import { generateSafeIntentTxHash } from "@fountain/protocol-sdk/src/automations";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";

const prepareIndividualIntentInsert = ({
  chainId,
  safeId,
  intentGroupId,
  createdById,
  safeIntentJson,
  name,
}: {
  chainId: ChainId;
  safeId: SafeId;
  intentGroupId: SafeIntentGroupId;
  createdById: UserId;
  safeIntentJson: string;
  name?: string;
}) => {
  const formedData = StaticIntentSafeIntentSchema.parse(
    JSON.parse(safeIntentJson),
  );
  const safeIntentHash = generateSafeIntentTxHash(
    {
      chainId: chainId,
      verifyingContract: getContractAddress(chainId, "intentActionManager"),
    },
    formedData,
  );

  return {
    safeIntentHash,
    status: "PROPOSED" as "PROPOSED" | "ACTIVE", // ignore this hack to shut up typescript haha
    safeId: safeId,
    createdBy: createdById,
    groupId: intentGroupId,
    name,
    safeIntentJson,
    nonce: formedData.nonce,
    deadline: BigInt(formedData.deadline),
  };
};

export const proposeSafeIntentGroup: NonNullable<
  MutationResolvers["proposeSafeIntentGroup"]
> = async (_parent, { input }, { authInfo }) => {
  const userId = authInfo?.user?.id;
  if (!userId) throw new Error("User not authenticated");

  const intentGroup = await insertSafeIntentGroup(input.safeId);

  const dbSafe = await getSafeById(input.safeId);
  const preparedIntents = input.intentsWithNames.map((intentWithName) =>
    prepareIndividualIntentInsert({
      chainId: dbSafe.chainId,
      safeId: input.safeId,
      intentGroupId: intentGroup.id,
      createdById: userId,
      name: intentWithName.name,
      safeIntentJson: intentWithName.safeIntent,
    }),
  );

  await insertSafeIntents(preparedIntents);

  return intentGroup.id;
};
