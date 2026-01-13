import { graphql } from "../../gql";
import { OrganizationSafesWithDelegatesQuery } from "../../gql/generated/graphql";
import { useQuery, WatchQueryFetchPolicy } from "@apollo/client";
import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { useAccount } from "wagmi";

export const SAFES_WITH_DELEGATES_DOC = graphql(`
  query OrganizationSafesWithDelegates(
    $organizationId: OrganizationId!
    $chainId: ChainId
    $includeHidden: Boolean
  ) {
    organization(id: $organizationId) {
      id
      safes(chainId: $chainId, includeHidden: $includeHidden) {
        ...CompactSafeFields
        delegateAddresses
      }
    }
  }
`);

export const useOrganizationSafesWithDelegates = (
  fetchPolicy?: WatchQueryFetchPolicy,
  includeHidden?: boolean,
) => {
  const { orgId } = useParams();
  const { chainId } = useAccount();

  const { data, ...rest } = useQuery(SAFES_WITH_DELEGATES_DOC, {
    variables: {
      organizationId: orgId ?? "",
      includeHidden,
    },
    skip: !orgId,

    fetchPolicy: fetchPolicy,
  });

  const safes = useMemo(() => {
    return (
      data?.organization.safes?.map((safe) => ({
        ...safe,
        isWriteableNetwork: safe.chainId.toString() === chainId?.toString(),
      })) ?? []
    );
  }, [data, chainId]);

  return {
    safes,
    ...rest,
  };
};

export type OrganizationSafeWithDelegates = NonNullable<
  OrganizationSafesWithDelegatesQuery["organization"]["safes"]
>[number];
