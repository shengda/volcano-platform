import { graphql } from "../../gql";
import { AuthUserQuery } from "../../gql/generated/graphql";
import { AuthContext } from "../contexts/AuthContext";
import { useAccessToken } from "../hooks";
import { useQuery } from "@apollo/client";
import { Auth0Provider, useAuth0 } from "@auth0/auth0-react";
import { PropsWithChildren, useCallback, useMemo } from "react";

const query = graphql(`
  query AuthUser {
    user {
      id
    }
  }
`);

export const InternalAuthProvider: React.FC<PropsWithChildren> = ({
  children,
}) => {
  const { isLoading: isAuth0Loading, isAuthenticated: isAuth0Authenticated } =
    useAuth0();
  const accessToken = useAccessToken();
  const { data, loading, client } = useQuery(query, {
    skip: !accessToken,
  });

  const setUser = useCallback(
    (id: string) => {
      client.writeQuery<AuthUserQuery>({
        query,
        data: {
          user: { id, __typename: "User" },
        },
      });
    },
    [client],
  );

  const isFountainAuthenticated = useMemo(
    () => data?.user?.id !== undefined,
    [data?.user?.id],
  );

  return (
    <AuthContext.Provider
      value={{
        isLoading: isAuth0Loading || loading,
        isAuth0Authenticated,
        isFountainAuthenticated,
        user: data?.user,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// These shouldn't change after script load so keep outside of components.
const searchParams = new URLSearchParams(window.location.search);
const inviteId = searchParams.get("inviteId");
const accessToken = searchParams.get("accessToken");
// eslint-disable-next-line react-refresh/only-export-components
export const REDIRECT_URL = new URL("login", window.location.origin);

export const AuthProvider: React.FC<PropsWithChildren> = ({ children }) => {
  const redirectUrl = new URL(REDIRECT_URL);
  if (inviteId) redirectUrl.searchParams.set("inviteId", inviteId);
  if (accessToken) redirectUrl.searchParams.set("accessToken", accessToken);

  return (
    <Auth0Provider
      authorizationParams={{
        redirect_uri: redirectUrl.href,
      }}
      clientId={import.meta.env["VITE_AUTH0_CLIENT_ID"]}
      domain={import.meta.env["VITE_AUTH0_DOMAIN"]}
      cacheLocation="localstorage"
    >
      {children}
    </Auth0Provider>
  );
};
