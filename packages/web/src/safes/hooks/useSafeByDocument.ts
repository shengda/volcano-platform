import {
  TypedDocumentNode,
  useQuery,
  WatchQueryFetchPolicy,
} from "@apollo/client";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";

export const useSafeByDocument = <U, V>({
  document,
  safeId,
  safeAddress,
  chainId,
  throwIfNotFound,
  fetchPolicy,
  forceSkip,
}: {
  document: TypedDocumentNode<U, V>;
  safeId?: string;
  safeAddress?: Address;
  chainId?: ChainId;
  throwIfNotFound?: boolean;
  fetchPolicy?: WatchQueryFetchPolicy;
  forceSkip?: boolean;
}) => {
  return useQuery(document, {
    variables: {
      input: {
        safeId: safeId!,
        safeAddress: safeAddress!,
        chainId: chainId!,
        throwIfNotFound,
      },
    },
    skip: forceSkip || (!safeId && (!safeAddress || !chainId)),
    fetchPolicy: fetchPolicy,
  });
};
