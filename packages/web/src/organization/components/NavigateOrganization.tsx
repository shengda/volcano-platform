import { FC } from "react";
import { Navigate, NavigateProps, useParams } from "react-router-dom";

export const NavigateOrganization: FC<NavigateProps> = ({ to, ...rest }) => {
  const { orgId } = useParams();
  return <Navigate to={`/organization/${orgId}${to}`} {...rest} />;
};
