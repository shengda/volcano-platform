import { rolesEnum } from "../../database/schema";

export type RolePermissionType =
  | "INVITE_USER"
  | "REMOVE_USER"
  | "CREATE_SAFE"
  | "ADD_REMOVE_ORG_CONTACT"
  | "MODIFY_SELF_CONTACT"
  | "ADD_REMOVE_ORG_WALLET"
  | "ADD_REMOVE_SELF_WALLET"
  | "APPROVE_REJECT_WALLET"
  | "UPDATE_MEMBER_ROLE"
  | "ACTIVATE_DEACTIVATE_MEMBER"
  | "UPDATE_ORGANIZATION_NAME";

export const hasPermission = (
  role: (typeof rolesEnum)["enumValues"][number],
  permission: RolePermissionType,
) => {
  switch (role) {
    case "ADMIN":
    case "SUPER_ADMIN":
      return adminPermissions.some((p) => p.permission === permission);
    case "MANAGER":
      return managerPermissions.some((p) => p.permission === permission);
    case "USER":
      return userPermissions.some((p) => p.permission === permission);
    default:
      return false;
  }
};

export const adminPermissions: ReadonlyArray<
  Readonly<{
    description: string;
    permission: RolePermissionType;
    adminApprovalRequired: boolean;
  }>
> = [
  {
    description: "Invite a user to the organization",
    permission: "INVITE_USER",
    adminApprovalRequired: false,
  },
  {
    description: "Remove a user from the organization",
    permission: "REMOVE_USER",
    adminApprovalRequired: false,
  },
  {
    description: "Create a new Safe account",
    permission: "CREATE_SAFE",
    adminApprovalRequired: false,
  },
  {
    description: "Add or remove contacts of organization",
    permission: "ADD_REMOVE_ORG_CONTACT",
    adminApprovalRequired: false,
  },
  {
    description: "Modify contact of self",
    permission: "MODIFY_SELF_CONTACT",
    adminApprovalRequired: false,
  },
  {
    description: "Add or remove wallets of organization",
    permission: "ADD_REMOVE_ORG_WALLET",
    adminApprovalRequired: false,
  },
  {
    description: "Add or remove wallets of self",
    permission: "ADD_REMOVE_SELF_WALLET",
    adminApprovalRequired: false,
  },
  {
    description: "Approve or reject internal addresses",
    permission: "APPROVE_REJECT_WALLET",
    adminApprovalRequired: false,
  },
  {
    description: "Update member role",
    permission: "UPDATE_MEMBER_ROLE",
    adminApprovalRequired: false,
  },
  {
    description: "Activate or deactivate member",
    permission: "ACTIVATE_DEACTIVATE_MEMBER",
    adminApprovalRequired: false,
  },
  {
    description: "Update organization name",
    permission: "UPDATE_ORGANIZATION_NAME",
    adminApprovalRequired: false,
  },
];

export const managerPermissions: ReadonlyArray<
  Readonly<{
    description: string;
    permission: RolePermissionType;
    adminApprovalRequired: boolean;
  }>
> = [
  {
    description: "Create a new Safe account",
    permission: "CREATE_SAFE",
    adminApprovalRequired: false,
  },
  {
    description: "Add or remove contacts of organization",
    permission: "ADD_REMOVE_ORG_CONTACT",
    adminApprovalRequired: false,
  },
  {
    description: "Modify contact of self",
    permission: "MODIFY_SELF_CONTACT",
    adminApprovalRequired: false,
  },
  {
    description: "Add or remove wallets of organization",
    permission: "ADD_REMOVE_ORG_WALLET",
    adminApprovalRequired: true,
  },
  {
    description: "Add or remove wallets of self",
    permission: "ADD_REMOVE_SELF_WALLET",
    adminApprovalRequired: true,
  },
];

export const userPermissions: ReadonlyArray<
  Readonly<{
    description: string;
    permission: RolePermissionType;
    adminApprovalRequired: boolean;
  }>
> = [
  {
    description: "Modify contact of self",
    permission: "MODIFY_SELF_CONTACT",
    adminApprovalRequired: false,
  },
  {
    description: "Add or remove wallets of self",
    permission: "ADD_REMOVE_SELF_WALLET",
    adminApprovalRequired: true,
  },
];
