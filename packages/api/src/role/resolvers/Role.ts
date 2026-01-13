import type {
  Role as RoleType,
  RoleResolvers,
  RolePermission,
} from "./../../graphql/generated/types.generated";
import {
  adminPermissions,
  managerPermissions,
  userPermissions,
} from "@fountain/drizzle/src/role/controllers/permissions";

export const Role: RoleResolvers = {
  permissions(role: RoleType): RolePermission[] {
    switch (role.name) {
      case "ADMIN":
      case "SUPER_ADMIN":
        return [...adminPermissions];
      case "MANAGER":
        return [...managerPermissions];
      case "USER":
        return [...userPermissions];
    }
  },
};
