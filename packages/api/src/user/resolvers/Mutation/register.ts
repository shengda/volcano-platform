import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { Email } from "@fountain/common/src/Email";
import { getEmailAccess } from "@fountain/drizzle/src/access-list/database/getEmailAccess";
import { registerUser } from "@fountain/drizzle/src/user/database/registerUser";

export const register: NonNullable<MutationResolvers["register"]> = async (
  _parent,
  { input },
  { authInfo },
) => {
  if (!authInfo?.userInfo) throw new Error("Unauthenticated");

  if (authInfo.user) throw new Error("User already registered");

  // Currently we are accepting registration from emails on the access list only
  // Users on the access list may invite other users once signed in
  const email = Email.ofStringOrThrow(authInfo.userInfo.email);

  const access = await getEmailAccess(email);

  if (access === undefined) {
    throw new Error("Email not on access list");
  }

  return await registerUser({
    email: email,
    firstName: input.firstName,
    lastName: input.lastName,
  });
};
