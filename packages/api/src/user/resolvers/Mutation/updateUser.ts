import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { updateUserName } from "@fountain/drizzle/src/user/database/updateUser";
import { updateContactName } from "@fountain/drizzle/src/wallet/database/updateContact";

export const updateUser: NonNullable<MutationResolvers["updateUser"]> = async (
  _parent,
  { input },
  { authInfo },
) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  const updatedUser = await updateUserName({
    id: authInfo.user.id,
    firstName: input.firstName,
    lastName: input.lastName,
  });

  await updateContactName({
    userId: authInfo.user.id,
    firstName: input.firstName,
    lastName: input.lastName,
  });

  return updatedUser;
};
