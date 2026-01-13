import type { MutationResolvers } from "../../../graphql/generated/types.generated";
import { createKey } from "@fountain/drizzle/src/api-key/database/apiKeys";

export const createApiKey: NonNullable<
  MutationResolvers["createApiKey"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");
  return createKey(authInfo.user.id, input.name);
};
