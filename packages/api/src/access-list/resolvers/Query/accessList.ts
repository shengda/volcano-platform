import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { Email } from "@fountain/common/src/Email";
import { drizzle } from "@fountain/drizzle";
import { isAccessListEditor } from "@fountain/drizzle/src/access-list/controllers/accessListEditors";

export const accessList: NonNullable<QueryResolvers["accessList"]> = async (
  _parent,
  _arg,
  { authInfo },
) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  if (!isAccessListEditor(Email.ofStringOrThrow(authInfo.user.email)))
    throw new Error("Unauthorized");

  const accessList = await drizzle().query.accessList.findMany();

  return accessList;
};
