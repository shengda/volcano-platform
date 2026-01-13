import { WalletGroupsQuery } from "../../gql/generated/graphql";
import { useOrganization } from "../../organization";
import { gql, useQuery, WatchQueryFetchPolicy } from "@apollo/client";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";

/**
 * `useOrganizationWalletGroups` get all wallet groups from an organization
 */
export function useOrganizationWalletGroups(
  fetchPolicy?: WatchQueryFetchPolicy,
) {
  const { orgId } = useOrganization();
  const { data, ...rest } = useQuery<WalletGroupsQuery>(WALLET_GROUPS_DOC, {
    variables: { organizationId: orgId ?? "" },
    skip: !orgId,

    fetchPolicy: fetchPolicy,
  });

  const mappedWalletGroups =
    data?.getWalletGroups?.map((group) => ({
      ...group,
      wallets: group.wallets?.map((wallet) => ({
        ...wallet,
        chainIds:
          wallet.chainIds?.map((id) => ChainId.ofIntOrThrow(BigInt(id))) ?? [],
      })),
    })) ?? [];

  return {
    walletGroups: mappedWalletGroups,
    ...rest,
  };
}

export type OrgWalletsGroup = WalletGroupsQuery["getWalletGroups"][number];
export const WALLET_GROUPS_DOC = gql`
  query WalletGroups($organizationId: OrganizationId!) {
    getWalletGroups(organizationId: $organizationId) {
      id
      name
      wallets {
        walletId
        address
        name
        createdAt
        chainIds

        ... on InternalWallet {
          contact {
            __typename
            contactId
            firstName
            lastName
            email
          }
        }
        ... on ExternalWallet {
          contact {
            __typename
            contactId
            firstName
            lastName
            email
          }
        }
      }
    }
  }
`;
