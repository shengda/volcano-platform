import { mapContact } from "../../mapping/mapContact";
import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { getOrgContacts } from "@fountain/drizzle/src/wallet/database/getContact";

export const contacts: NonNullable<QueryResolvers["contacts"]> = async (
  _parent,
  { organizationId },
  { authInfo },
) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  assertOrganizationAccess(authInfo.user, organizationId);

  const contacts = await getOrgContacts(organizationId);

  return contacts.map(mapContact);
};
