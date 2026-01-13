import { useApolloClient } from "@apollo/client";

export const useGetApolloCache = () => {
  const client = useApolloClient();
  const cache = client.cache.extract();
  return cache;
};
