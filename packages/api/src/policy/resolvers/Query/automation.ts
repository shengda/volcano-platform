import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { getAutomationStruct } from "@fountain/protocol-sdk";

export const automation: NonNullable<QueryResolvers["automation"]> = async (
  _parent,
  { input },
  { authInfo },
) => {
  if (!authInfo?.user) throw new Error("Unauthorized");
  return await getAutomationStruct(input);
};
