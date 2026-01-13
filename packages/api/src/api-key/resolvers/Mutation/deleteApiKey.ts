import type { MutationResolvers } from "../../../graphql/generated/types.generated";
import { deleteKey } from "@fountain/drizzle/src/api-key/database/apiKeys";

export const deleteApiKey: NonNullable<
  MutationResolvers["deleteApiKey"]
> = async (_parent, { id }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");
  const apiKey = await deleteKey(id);
  if (apiKey.userId !== authInfo.user.id) throw new Error("Unauthorized");
  return apiKey;
};
