import { useAuth } from "../../auth";
import { useUserOrgs } from "../../hooks/queries/useUserOrgs";
import { LoadingScreen } from "../../ui";
import { FC, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export const UserOrganizationsView: FC = () => {
  const {
    isFountainAuthenticated,
    isAuth0Authenticated,
    isLoading: authLoading,
  } = useAuth();
  const { data: orgsData, loading: orgsLoading } = useUserOrgs();
  const navigate = useNavigate();

  const verifyOrgRedirection = useCallback(async () => {
    if (authLoading || orgsLoading) return;

    if (!isAuth0Authenticated) {
      return navigate("/login");
    }

    if (!isFountainAuthenticated || !orgsData) {
      return navigate("/onboarding");
    }

    if (orgsData.userOrganizations.length > 0) {
      return navigate(
        `/organization/${orgsData.userOrganizations[0]?.id}/accounts`,
        { replace: true },
      );
    } else {
      return navigate("/onboarding");
    }
  }, [
    authLoading,
    orgsLoading,
    orgsData,
    isAuth0Authenticated,
    navigate,
    isFountainAuthenticated,
  ]);

  useEffect(() => {
    verifyOrgRedirection();
  }, [verifyOrgRedirection]);

  if (orgsLoading || authLoading || !orgsData) return <LoadingScreen />;

  // TODO: implement multiple organizations selection
  return null;
};
