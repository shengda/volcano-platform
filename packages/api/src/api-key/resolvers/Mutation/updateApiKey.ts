import type { MutationResolvers } from "../../../graphql/generated/types.generated";
import { updateKey } from "@fountain/drizzle/src/api-key/database/apiKeys";

export const updateApiKey: NonNullable<
  MutationResolvers["updateApiKey"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");
  const apiKey = await updateKey(input.id, input.name);
  if (apiKey.userId !== authInfo.user.id) throw new Error("Unauthorized");
  return apiKey;
};
