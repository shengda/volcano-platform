import { useCurrentMember } from "./useCurrentMember";

export function useIsSuperAdmin() {
  const { userInfo, loading } = useCurrentMember();
  return {
    isSuperAdmin: userInfo?.role.name === "SUPER_ADMIN",
    loading,
  };
}
