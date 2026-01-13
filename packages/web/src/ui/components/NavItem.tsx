import { LinkOrganization } from "../../organization";
import React, { FC } from "react";
import { twMerge } from "tailwind-merge";

type Props = {
  icon: React.ReactElement;
  label: string;
  to: string;
  selected: boolean;
  onClick?: () => void;
};

export const NavItem: FC<Props> = ({ icon, label, to, selected, onClick }) => {
  const getIcon = (icon: React.ReactElement, isActive: boolean) =>
    React.Children.map(icon, (child: React.ReactElement) => {
      return React.cloneElement(child, {
        stroke: isActive ? "#2C3B58" : "#6C7EA0",
        fill: isActive ? "#2C3B58" : "#6C7EA0",
      });
    });

  return (
    <LinkOrganization
      className={twMerge(
        "flex flex-row items-center gap-4 rounded-lg p-2 text-sm text-[#6C7EA0] hover:bg-gray-50 hover:text-[#6C7EA0]",
        selected &&
          "hover:bg-none! border border-[#D5E0F6] text-[#2C3B58] shadow hover:text-[#2C3B58]",
      )}
      to={to}
      onClick={onClick}
    >
      {getIcon(icon, selected)}
      {label}
    </LinkOrganization>
  );
};
