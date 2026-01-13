import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { Email } from "@fountain/common/src/Email";
import { drizzle } from "@fountain/drizzle";
import { isAccessListEditor } from "@fountain/drizzle/src/access-list/controllers/accessListEditors";
import { getEmailAccess } from "@fountain/drizzle/src/access-list/database/getEmailAccess";
import { accessList } from "@fountain/drizzle/src/access-list/database/schema";
import { sendAccessListInvitationEmail } from "@fountain/drizzle/src/access-list/email";

export const grantAccess: NonNullable<
  MutationResolvers["grantAccess"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  if (!isAccessListEditor(Email.ofStringOrThrow(authInfo.user.email)))
    throw new Error("Unauthorized");

  const existing = await getEmailAccess(input.email);

  if (existing) throw new Error("Email already has access");

  const [access] = await drizzle()
    .insert(accessList)
    .values({
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
    })
    .returning();

  if (access === undefined) {
    throw new Error("Something went wrong when inserting access");
  }

  try {
    await sendAccessListInvitationEmail(
      `${input.firstName} ${input.lastName}`,
      input.email,
    );
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error(e);
    throw new Error("Failed to send invitation email");
  }
  return access;
};
