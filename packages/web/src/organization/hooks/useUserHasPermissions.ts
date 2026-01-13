import { RolePermissionType } from "../../gql/generated/graphql";
import { useCurrentMember } from "../../team/hooks/useCurrentMember";
import { useCallback } from "react";

export const useUserHasPermissions = () => {
  const { userInfo } = useCurrentMember();

  return useCallback(
    (permission: RolePermissionType[]): boolean => {
      if (userInfo) {
        return Boolean(
          userInfo.role.permissions?.find((p) =>
            permission.includes(p.permission),
          ),
        );
      }

      return false;
    },
    [userInfo],
  );
};
