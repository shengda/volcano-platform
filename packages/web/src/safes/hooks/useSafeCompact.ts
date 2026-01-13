import { graphql } from "../../gql";
import { SafeCompactQuery } from "../../gql/generated/graphql";
import { useSafeByDocument } from "./useSafeByDocument";
import { WatchQueryFetchPolicy } from "@apollo/client";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";

export const COMPACT_SAFE_DOC = graphql(`
  query SafeCompact($input: SafeQueryInput!) {
    safe(input: $input) {
      ...CompactSafeFields
    }
  }
`);

export const useSafeCompact = ({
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
}) => {
  const { data, ...rest } = useSafeByDocument({
    document: COMPACT_SAFE_DOC,
    safeId,
    safeAddress,
    chainId,
    throwIfNotFound,
    fetchPolicy,
  });

  return {
    safe: data?.safe ?? undefined,
    ...rest,
  };
};

export type SafeCompact = NonNullable<SafeCompactQuery["safe"]>;
