import { graphql } from "../../gql";
import { SafeWithDelegatesQuery } from "../../gql/generated/graphql";
import { useSafeByDocument } from "./useSafeByDocument";
import { WatchQueryFetchPolicy } from "@apollo/client";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";

export const SAFE_WITH_DELEGATES_DOC = graphql(`
  query SafeWithDelegates($input: SafeQueryInput!) {
    safe(input: $input) {
      ...CompactSafeFields
      delegateAddresses
    }
  }
`);

export function useSafeWithDelegates({
  safeId,
  safeAddress,
  chainId,
  throwIfNotFound,
  fetchPolicy,
}: {
  safeId?: string;
  safeAddress?: Address;
  chainId?: ChainId;
  throwIfNotFound?: boolean;
  fetchPolicy?: WatchQueryFetchPolicy;
}) {
  const { data, ...rest } = useSafeByDocument({
    document: SAFE_WITH_DELEGATES_DOC,
    safeId,
    safeAddress,
    chainId,
    fetchPolicy,
    throwIfNotFound,
  });

  return {
    safe: data?.safe ?? undefined,
    ...rest,
  };
}

export type SafeWithDelegates = NonNullable<SafeWithDelegatesQuery["safe"]>;
