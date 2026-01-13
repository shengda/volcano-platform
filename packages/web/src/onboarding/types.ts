import { RoleType } from "../gql/generated/graphql.ts";

export type NewOrgFormData = {
  firstName: string;
  lastName: string;
  organizationName: string;
};

export type Member = {
  memberEmail: string;
  permissionLevel: RoleType;
  isEmailValid?: boolean;
};

export type SignUpDetails = {
  admins: string[];
  manager: string;
  user: string;
  companyName: string;
  superAdminName: string;
};
