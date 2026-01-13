import { useAuth0 } from "@auth0/auth0-react";
import { useQuery } from "@tanstack/react-query";

export function useAccessToken() {
  const { isAuthenticated, getAccessTokenSilently } = useAuth0();

  const { data: accessToken } = useQuery({
    queryKey: ["accessToken", isAuthenticated],
    queryFn: () => getAccessTokenSilently(),
  });

  return accessToken;
}
