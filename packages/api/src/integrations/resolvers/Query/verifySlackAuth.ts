import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { isSlackAuthValid } from "@fountain/drizzle/src/integrations/isSlackAuthValid";

export const verifySlackAuth: NonNullable<
  QueryResolvers["verifySlackAuth"]
> = async (_parent, { userId }, { authInfo }) => {
  if (authInfo?.user === undefined) throw new Error("Unauthorized");

  return (await isSlackAuthValid(userId)) ? "success" : "error";
};
