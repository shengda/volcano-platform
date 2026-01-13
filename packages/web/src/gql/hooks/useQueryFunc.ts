import { useAlert } from "../../ui";
import { useClient } from "./useClient";
import {
  TypedDocumentNode,
  VariablesOf,
  ResultOf,
} from "@graphql-typed-document-node/core";
import { useState, useCallback } from "react";

export const CLIENT_NOT_CONFIGURED = Symbol("CLIENT_NOT_CONFIGURED");
export const QUERY_ERROR = Symbol("QUERY_ERROR");

export function useQueryFunc<T, V>(document: TypedDocumentNode<T, V>) {
  const openAlert = useAlert();
  const client = useClient();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<unknown>();
  const [result, setResult] = useState<ResultOf<typeof document>>();

  const queryFunc = useCallback(
    async (
      variables?: VariablesOf<typeof document>,
    ): Promise<T | typeof CLIENT_NOT_CONFIGURED> => {
      if (client === undefined) return CLIENT_NOT_CONFIGURED;

      try {
        setIsLoading(true);
        const result = await client.request(document, variables ?? {});
        setResult(result);
        setIsLoading(false);
        return result;
      } catch (error: unknown) {
        setIsLoading(false);
        setError(error);
        openAlert({
          type: "error",
          title: "There was an error",
          message: "Please try again, or contact support.",
        });
        throw error;
      }
    },
    [client, document, setResult, openAlert],
  );

  return { result, isLoading, queryFunc, error };
}
