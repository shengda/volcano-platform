import { useOrganization } from "..";
import { FC } from "react";
import { NavLink, NavLinkProps } from "react-router-dom";

export const NavLinkOrganization: FC<NavLinkProps> = ({
  children,
  to,
  ...rest
}) => {
  const { orgId } = useOrganization();
  return (
    <NavLink to={`/organization/${orgId}${to}`} {...rest}>
      {children}
    </NavLink>
  );
};
