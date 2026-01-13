import { useAuth } from "..";
import { useQueryParams } from "../../utils";
import { useAuth0 } from "@auth0/auth0-react";
import { useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const { user, loginWithRedirect } = useAuth0();
  const { isFountainAuthenticated, isAuth0Authenticated, isLoading } =
    useAuth();
  const query = useQueryParams();
  const inviteId = query.get("inviteId");
  const signUp = query.get("signUp");

  const login = useCallback(() => {
    if (inviteId || signUp) {
      loginWithRedirect({ authorizationParams: { screen_hint: "signup" } });
    } else loginWithRedirect();
  }, [inviteId, loginWithRedirect, signUp]);

  useEffect(() => {
    if (isLoading) return;

    if (!isAuth0Authenticated) return login();

    if (isFountainAuthenticated) return navigate("/");

    if (user && user.email) {
      return inviteId
        ? navigate(`/onboarding?inviteId=${inviteId}`)
        : navigate("/onboarding");
    }

    return;
  }, [
    user,
    isLoading,
    isAuth0Authenticated,
    isFountainAuthenticated,
    inviteId,
    login,
    navigate,
  ]);

  return null;
};
