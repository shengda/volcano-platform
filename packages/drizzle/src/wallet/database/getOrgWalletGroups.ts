import { drizzle } from "../../database";
import {
  OrganizationId,
  WalletGroupId,
  walletsToGroups,
} from "../../database/schema";
import { eq } from "drizzle-orm";

export function getOrgWalletGroups(orgId: OrganizationId) {
  return drizzle().query.walletsToGroups.findMany({
    where: eq(walletsToGroups.organizationId, orgId),
    with: {
      group: true,
    },
  });
}

export function getWalletsByGroupId(groupId: WalletGroupId) {
  return drizzle().query.walletsToGroups.findMany({
    where: eq(walletsToGroups.groupId, groupId),
    with: {
      wallet: {
        with: {
          contact: true,
        },
      },
      group: true,
    },
  });
}
