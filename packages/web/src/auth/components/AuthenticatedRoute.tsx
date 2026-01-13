import { useAuth } from "..";
import { LoadingScreen } from "../../ui";
import { WalletProvider } from "../../wallet/components/WalletProvider";
import { withAuthenticationRequired } from "@auth0/auth0-react";
import { Outlet } from "react-router-dom";

const AuthenticatedRoute: React.FC = () => {
  const { isLoading } = useAuth();

  if (isLoading) return <LoadingScreen />;

  return (
    <WalletProvider>
      <Outlet />
    </WalletProvider>
  );
};

/**
 * One needs to be authenticated with Auth0 before checking if Fountain authenticated.
 */
export const ProtectedAuthenticatedRoute =
  withAuthenticationRequired(AuthenticatedRoute);
