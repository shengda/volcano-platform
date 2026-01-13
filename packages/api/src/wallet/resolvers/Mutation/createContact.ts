import { mapContact } from "../../mapping/mapContact";
import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { hasPermission } from "@fountain/drizzle/src/role/controllers/permissions";
import { insertContactOrIgnore } from "@fountain/drizzle/src/wallet/database/createContact";

export const createContact: NonNullable<
  MutationResolvers["createContact"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  const {
    contactType,
    individualContactInput,
    organizationContactInput,
    organizationId,
  } = input;

  assertOrganizationAccess(authInfo.user, organizationId);

  const userOrg = authInfo.user.usersToOrganizations.find(
    (r) => r.organizationId === organizationId,
  );

  if (!userOrg) throw new Error("Unauthorized");

  if (!hasPermission(userOrg.role, "ADD_REMOVE_ORG_CONTACT")) {
    throw new Error("Unauthorized");
  }

  if (individualContactInput && organizationContactInput) {
    throw new Error(
      "Must provide either individual contact or organization contact input",
    );
  }

  if (individualContactInput) {
    const contact = await insertContactOrIgnore({
      firstName: individualContactInput.firstName,
      lastName: individualContactInput.lastName,
      email: individualContactInput.email,
      organizationId,
      type: contactType,
      entity: "INDIVIDUAL",
      createdBy: authInfo.user.id,
    });

    return mapContact(contact);
  } else if (organizationContactInput) {
    const contact = await insertContactOrIgnore({
      firstName: organizationContactInput.contactPersonFirstName,
      lastName: organizationContactInput.contactPersonLastName,
      email: organizationContactInput.contactPersonEmail,
      orgAddress: organizationContactInput.orgAddress,
      orgName: organizationContactInput.orgName,
      organizationId,
      type: contactType,
      entity: "ORGANIZATION",
      createdBy: authInfo.user.id,
    });

    return mapContact(contact);
  }

  throw new Error("Invalid contact input");
};
