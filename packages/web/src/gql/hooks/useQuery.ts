import { useClient } from "./useClient";
import { TypedDocumentNode } from "@graphql-typed-document-node/core";
import { useState, useEffect } from "react";

export function useQuery<T, V>(query: TypedDocumentNode<T, V>) {
  const client = useClient();
  const [isLoading, setIsLoading] = useState(true);
  const [result, setResult] = useState<T>();

  useEffect(() => {
    if (client === undefined) return;
    (async () => {
      setIsLoading(true);
      const result = await client.request(query);
      setResult(result);
      setIsLoading(false);
    })();
  }, [client, query, setResult]);

  return { result, isLoading };
}
