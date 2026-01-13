import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { Email } from "@fountain/common/src/Email";
import { getEmailAccess } from "@fountain/drizzle/src/access-list/database/getEmailAccess";

export const emailAccess: NonNullable<QueryResolvers["emailAccess"]> = async (
  _parent,
  { email },
) => {
  const emailParsed = Email.ofStringOrThrow(email);
  const access = await getEmailAccess(emailParsed);

  if (!access) {
    throw new Error("Invalid email");
  }

  return access;
};
