import { RolePermissionType } from "../../gql/generated/graphql";
import { useUserHasPermissions } from "../hooks/useUserHasPermissions";
import { NavigateOrganization } from "./NavigateOrganization";
import { FC, Fragment, ReactNode } from "react";

type Props = {
  children?: ReactNode;
  roles: RolePermissionType[];
};

export const RoleRoute: FC<Props> = ({ children, roles }): JSX.Element => {
  const hasPermission = useUserHasPermissions();

  if (!hasPermission(roles)) return <NavigateOrganization to="/" replace />;
  return <Fragment>{children}</Fragment>;
};
