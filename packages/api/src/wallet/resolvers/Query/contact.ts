import { mapContact } from "../../mapping/mapContact";
import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { getContact } from "@fountain/drizzle/src/wallet/database/getContact";

export const contact: NonNullable<QueryResolvers["contact"]> = async (
  _parent,
  { id },
  { authInfo },
) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  const dbContact = await getContact(id);
  if (!dbContact) throw new Error("Contact not found");

  assertOrganizationAccess(authInfo.user, dbContact.organizationId);

  return mapContact(dbContact);
};
