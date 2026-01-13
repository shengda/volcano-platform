import { mapWallet } from "../../mapping/mapWallet";
import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { hasPermission } from "@fountain/drizzle/src/role/controllers/permissions";
import { createNewWallet } from "@fountain/drizzle/src/wallet/database/createWallet";
import { getContact } from "@fountain/drizzle/src/wallet/database/getContact";

export const createWallet: NonNullable<
  MutationResolvers["createWallet"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  const { address, contactId, name, organizationId, groupIds, chainIds } =
    input;

  assertOrganizationAccess(authInfo.user, organizationId);

  const userOrg = authInfo.user.usersToOrganizations.find(
    (r) => r.organizationId === organizationId,
  );

  if (!userOrg) throw new Error("Unauthorized");

  const contact = await getContact(contactId);
  if (!contact) throw new Error("Invalid contact id provided");

  // Check permissions to create wallet
  // if other user's contact then only users with ADD_REMOVE_ORG_WALLET
  // if own contact then only users with ADD_REMOVE_SELF_WALLET
  if (contact.userId !== authInfo.user.id) {
    assertOrganizationAccess(authInfo.user, contact.organizationId);
    const permitted = hasPermission(userOrg.role, "ADD_REMOVE_ORG_WALLET");
    if (!permitted) throw new Error("Unauthorized");
  } else {
    const permitted = hasPermission(userOrg.role, "ADD_REMOVE_SELF_WALLET");
    if (!permitted) throw new Error("Unauthorized");
  }

  // If user has permission to approve/reject wallet, set status to ACTIVE
  // Otherwise, set status to PENDING and await approval from admins
  let status: "PENDING" | "ACTIVE" | "REJECTED" | "DELETED" = "PENDING";
  if (hasPermission(userOrg.role, "APPROVE_REJECT_WALLET")) {
    status = "ACTIVE";
  }

  // Create new wallet and add to groups if provided
  const newWallet = await createNewWallet(
    {
      name,
      status,
      address,
      organizationId,
      contactId,
      createdBy: authInfo.user.id,
      chainIds: chainIds,
    },
    groupIds ?? [],
  );

  return mapWallet({ ...newWallet, contact });
};
