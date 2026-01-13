import { graphql } from "../../gql";
import { OrganizationWalletsQuery } from "../../gql/generated/graphql";
import { useQuery, WatchQueryFetchPolicy } from "@apollo/client";
import { useParams } from "react-router-dom";

/** @description `useOrganizationWallets` is a hook that fetches the wallets for the current organization. */
export function useOrganizationWallets(
  fetchPolicy?: WatchQueryFetchPolicy,
  forceSkip?: boolean,
) {
  const { orgId } = useParams();

  const { data, ...rest } = useQuery(ORGANIZATION_WALLETS_DOC, {
    variables: {
      orgId: orgId ?? "",
    },
    skip: !orgId || forceSkip,

    fetchPolicy: fetchPolicy,
  });

  return {
    wallets:
      data?.organization.wallets
        ?.filter((wallet) => !!wallet)
        .map((wallet) => wallet!) ?? [],
    ...rest,
  };
}

export type OrgWallet = NonNullable<
  NonNullable<OrganizationWalletsQuery["organization"]["wallets"]>[number]
>;

export const ORGANIZATION_WALLETS_DOC = graphql(`
  query OrganizationWallets(
    $orgId: OrganizationId!
    $addressInput: [Address!]
  ) {
    organization(id: $orgId) {
      id
      wallets(addresses: $addressInput) {
        __typename
        walletId
        name
        address
        createdAt
        chainIds
        ... on InternalWallet {
          createdAt
          contact {
            contactId
            createdAt
            contactId
            email
            firstName
            lastName
            orgName
          }
        }
        ... on ExternalWallet {
          createdAt
          contact {
            contactId
            createdAt
            contactId
            email
            firstName
            lastName
            orgName
          }
        }
      }
    }
  }
`);
