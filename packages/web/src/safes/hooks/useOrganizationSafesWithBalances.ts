import { graphql } from "../../gql";
import {
  CompactSafeFieldsFragment,
  OrganizationSafesWithBalancesQuery,
} from "../../gql/generated/graphql";
import { useQuery, WatchQueryFetchPolicy } from "@apollo/client";
import { useParams } from "react-router-dom";
import { useAccount } from "wagmi";

export const SAFES_WITH_BALANCE_DOC = graphql(`
  query OrganizationSafesWithBalances(
    $organizationId: OrganizationId!
    $chainId: ChainId
  ) {
    safes(organizationId: $organizationId, chainId: $chainId) {
      ...CompactSafeFields
      balances {
        assetBalance
        asset {
          symbol
          name
          decimals
          contractAddress
          priceQuote {
            price
          }
        }
      }
    }
  }
`);

export function useOrganizationSafesWithBalances(
  fetchPolicy?: WatchQueryFetchPolicy,
  forceSkip?: boolean,
) {
  const { orgId } = useParams();
  const { chainId } = useAccount();

  const { data, ...rest } = useQuery(SAFES_WITH_BALANCE_DOC, {
    variables: {
      organizationId: orgId ?? "",
    },
    skip: !orgId || forceSkip,
    fetchPolicy: fetchPolicy,
  });

  return {
    safes:
      data?.safes.map((safe) => ({
        ...safe,
        isWriteableNetwork: safe.chainId.toString() === chainId?.toString(),
      })) ?? [],
    ...rest,
  };
}

export type OrganizationSafeWithBalances =
  OrganizationSafesWithBalancesQuery["safes"][number] &
    CompactSafeFieldsFragment;
