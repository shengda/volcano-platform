import { useOrganization } from "..";
import { FC } from "react";
import { Link, LinkProps } from "react-router-dom";

export const LinkOrganization: FC<LinkProps> = ({
  children,
  to,
  state,
  ...rest
}) => {
  const { orgId } = useOrganization();
  return (
    <Link to={`/organization/${orgId}${to}`} state={state} {...rest}>
      {children}
    </Link>
  );
};
