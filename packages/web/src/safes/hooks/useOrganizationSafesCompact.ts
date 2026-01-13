import { graphql } from "../../gql";
import {
  CompactOrganizationSafesCompactQuery,
  CompactSafeFieldsFragment,
} from "../../gql/generated/graphql";
import { useOrganization } from "../../organization";
import { useQuery, WatchQueryFetchPolicy } from "@apollo/client";
import { useAccount } from "wagmi";

export const COMPACT_SAFES_DOC = graphql(`
  query CompactOrganizationSafesCompact(
    $organizationId: OrganizationId!
    $chainId: ChainId
    $includeHidden: Boolean
  ) {
    safes(
      organizationId: $organizationId
      chainId: $chainId
      includeHidden: $includeHidden
    ) {
      ...CompactSafeFields
    }
  }
`);

export function useOrganizationSafesCompact(
  fetchPolicy?: WatchQueryFetchPolicy,
  forceSkip?: boolean,
  includeHidden?: boolean,
) {
  const { orgId } = useOrganization();
  const { chainId } = useAccount();

  const { data, ...rest } = useQuery(COMPACT_SAFES_DOC, {
    variables: {
      organizationId: orgId ?? "",
      includeHidden,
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

export type OrganizationSafeCompact =
  CompactOrganizationSafesCompactQuery["safes"][number] &
    CompactSafeFieldsFragment;
