import { useOrganization } from "../../organization";
import { useAuth0 } from "@auth0/auth0-react";

export function useCurrentMember() {
  const { members, loading } = useOrganization();
  const { user, isLoading } = useAuth0();

  return {
    userInfo: members?.find((member) => member.user.email === user?.email),
    loading: loading || isLoading,
  };
}
