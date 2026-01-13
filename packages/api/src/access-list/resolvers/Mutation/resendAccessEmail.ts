import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { Email } from "@fountain/common/src/Email";
import { isAccessListEditor } from "@fountain/drizzle/src/access-list/controllers/accessListEditors";
import { getEmailAccess } from "@fountain/drizzle/src/access-list/database/getEmailAccess";
import { sendAccessListInvitationEmail } from "@fountain/drizzle/src/access-list/email";

export const resendAccessEmail: NonNullable<
  MutationResolvers["resendAccessEmail"]
> = async (_parent, { email }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  if (!isAccessListEditor(Email.ofStringOrThrow(authInfo.user.email)))
    throw new Error("Unauthorized");

  const access = await getEmailAccess(email);

  if (!access) {
    throw new Error("Invalid email");
  }

  await sendAccessListInvitationEmail(
    `${access.firstName} ${access.lastName}`,
    access.email,
  );

  return access;
};
