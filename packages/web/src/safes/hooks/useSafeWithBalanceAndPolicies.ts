import { graphql } from "../../gql";
import { SafeWithBalanceAndPoliciesQuery } from "../../gql/generated/graphql";
import { useSafeByDocument } from "./useSafeByDocument";
import { WatchQueryFetchPolicy } from "@apollo/client";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";

export const SAFE_WITH_BALANCE_AND_POLICIES_DOC = graphql(`
  query SafeWithBalanceAndPolicies($input: SafeQueryInput!) {
    safe(input: $input) {
      ...CompactSafeFields
      policy {
        ...PolicyFragment
      }
      balances {
        ...BalanceFragment
      }
    }
  }
`);

export function useSafeWithBalanceAndPolicies({
  safeId,
  safeAddress,
  chainId,
  throwIfNotFound,
  fetchPolicy,
  forceSkip,
}: {
  safeId?: string;
  safeAddress?: Address;
  chainId?: ChainId;
  throwIfNotFound?: boolean;
  fetchPolicy?: WatchQueryFetchPolicy;
  forceSkip?: boolean;
}) {
  const { data, ...rest } = useSafeByDocument({
    document: SAFE_WITH_BALANCE_AND_POLICIES_DOC,
    safeId,
    safeAddress,
    chainId,
    fetchPolicy,
    throwIfNotFound,
    forceSkip,
  });

  return {
    safe: data?.safe ?? undefined,
    ...rest,
  };
}

export type SafeWithBalanceAndPolicies = NonNullable<
  SafeWithBalanceAndPoliciesQuery["safe"]
>;
