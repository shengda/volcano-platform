import type { QueryResolvers } from "../../../graphql/generated/types.generated";
import { getKeys } from "@fountain/drizzle/src/api-key/database/apiKeys";

export const apiKeys: NonNullable<QueryResolvers["apiKeys"]> = async (
  _parent,
  _args,
  { authInfo },
) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");
  return getKeys(authInfo.user.id);
};
