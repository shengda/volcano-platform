import { TYPE_POLICIES } from "../providers/apollo.constants";
import { ApolloCache, DocumentNode } from "@apollo/client";
import {
  isNotNullish,
  requireNotNullish,
} from "@fountain/common/src/Undefined";
import { Kind } from "graphql";

/**
 * Function that invalidates Apollo Client cache for given document nodes.
 * Can be used in place of `refetch` function returned by query hooks. Useful
 * when data does not need to be refetched immediately.
 *
 * @param cache Apollo Cache
 * @param documentNodes Nodes whose queries to invalidate
 */
export const invalidateByDocument = <T>(
  cache: ApolloCache<T>,
  documentNodes: DocumentNode[],
) => {
  const fieldsToInvalidate = documentNodes.flatMap((documentNode) =>
    documentNode.definitions.flatMap((definition) => {
      if (definition.kind !== Kind.OPERATION_DEFINITION) {
        return [];
      }
      return definition.selectionSet.selections
        .map((selection) => {
          if (selection.kind === Kind.FIELD) {
            return selection.name.value;
          }
          return null;
        })
        .filter(isNotNullish);
    }),
  );

  fieldsToInvalidate.forEach((fieldName) => {
    cache.evict({
      fieldName,
    });
    cache.gc();
  });
};

export type TypeForInvalidation =
  | keyof typeof TYPE_POLICIES
  | "Organization"
  | "Member"
  | "InternalWallet"
  | "ExternalWallet"
  | "InternalContact"
  | "ExternalContact";

/**
 * Function that invalidates Apollo Client cache for given GraphQL type.
 *
 * If type ids are configured properly in Apollo Client (https://www.apollographql.com/docs/react/caching/cache-configuration/#customizing-cache-ids)
 * this will also invalidate all other cached types/documents that contain `type`, even if it is deeply nested.
 * This will not, however, work well with types/documents that contain array of `type` or where `type` is nullable.
 * In that case consider using `invalidateByDocument` instead.
 *
 * This function works by removing all cached objects of type `type`. Apollo will then invalidate all other queries that contain references
 * to removed objects (that's why ids need to be configured correctly). However, if some query returns empty list or null then Apollo does not
 * know that this query is related to `type` so it will not be invalidated.
 *
 * @param cache Apollo Cache
 * @param type Type to invalidate
 * @param ids When given, will invalidate only objects of `type` and with id in `ids`. Otherwise
 *            will invalidate all object of `type`
 */
export const invalidateByType = <T extends object>(
  cache: ApolloCache<T>,
  type: TypeForInvalidation,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ids?: any[], // TODO: figure this out
) => {
  const cachedData = cache.extract();

  const idsToInvalidate =
    ids === undefined
      ? Object.keys(cachedData).filter((key) => key.startsWith(type))
      : ids.map((id) =>
          requireNotNullish(
            cache.identify({
              __typename: type,
              ...id,
            }),
          ),
        );

  idsToInvalidate.forEach((id) => {
    cache.evict({
      id,
    });
  });
};
