import { useAccessToken } from "../../auth";
import { GraphQLClient } from "graphql-request";
import { useMemo } from "react";

const url = import.meta.env["VITE_API_URL"] ?? "http://localhost:3000";
const endpoint = url + "/graphql";

export function useClient(tokenRequired = true): GraphQLClient | undefined {
  const accessToken = useAccessToken();

  return useMemo((): GraphQLClient | undefined => {
    if (tokenRequired && !accessToken) return undefined;

    return new GraphQLClient(endpoint, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });
  }, [tokenRequired, accessToken]);
}
