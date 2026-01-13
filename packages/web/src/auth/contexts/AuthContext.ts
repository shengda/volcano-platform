import { AuthUserQuery } from "../../gql/generated/graphql";
import { createContext } from "react";

export type AuthContextValue = {
  isLoading: boolean;
  isAuth0Authenticated: boolean;
  isFountainAuthenticated: boolean;
  user: AuthUserQuery["user"];
  setUser: (id: string) => void;
};

export const AuthContext = createContext<AuthContextValue>({
  isLoading: false,
  isAuth0Authenticated: false,
  isFountainAuthenticated: false,
  user: undefined,
  setUser: () => {},
});
