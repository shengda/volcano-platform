import { REDIRECT_URL } from "./AuthProvider";
import { useAuth0 } from "@auth0/auth0-react";

export const Logout: React.FC = () => {
  const { logout } = useAuth0();
  logout({
    logoutParams: {
      returnTo: REDIRECT_URL.href,
    },
  });
  return null;
};
