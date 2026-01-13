import type {
  QueryResolvers,
  WalletGroup,
} from "./../../../graphql/generated/types.generated";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { getOrgWalletGroups } from "@fountain/drizzle/src/wallet/database/getOrgWalletGroups";

export const getWalletGroups: NonNullable<
  QueryResolvers["getWalletGroups"]
> = async (_parent, { organizationId }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  assertOrganizationAccess(authInfo.user, organizationId);

  const response = await getOrgWalletGroups(organizationId);

  if (!response) throw new Error("We couldn't get wallet groups");

  const groupedWallets = {};

  response.forEach((item) => {
    const groupId = item.groupId;
    const groupName = item.group.name;

    if (!groupedWallets[groupId]) {
      groupedWallets[groupId] = {
        id: groupId,
        name: groupName,
      };
    }
  });

  const resultArray = Object.values(groupedWallets) as WalletGroup[];

  return resultArray;
};
