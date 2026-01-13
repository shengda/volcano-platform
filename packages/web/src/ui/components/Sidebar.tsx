import { LinkOrganization } from "../../organization";
import { NavLinkOrganization } from "../../organization/components/NavLinkOrganization.tsx";
import { useCurrentMember } from "../../team/hooks/useCurrentMember.ts";
import { LogoIcon } from "../assets";
import { WaveIcon } from "../assets/WaveIcon.tsx";
import { Avatar } from "./Avatar.tsx";
import { Button } from "./Button.tsx";
import { NavItem } from "./Sidebar.types.tsx";
import {
  BellIcon,
  WalletIcon,
  ArrowsUpDownIcon,
  PlayIcon,
  BookOpenIcon,
  UsersIcon,
  Cog6ToothIcon,
  ArrowPathIcon,
  PuzzlePieceIcon,
  CubeTransparentIcon,
} from "@heroicons/react/24/outline";
import { ArrowRightEndOnRectangleIcon } from "@heroicons/react/24/solid";
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { twMerge } from "tailwind-merge";

const navLinks: NavItem[] = [
  {
    title: "Accounts",
    Icon: WalletIcon,
    path: "/accounts",
  },
  {
    title: "Notifications (soon)",
    Icon: BellIcon,
    path: "/notifications",
    disabled: true,
  },
  {
    title: "Transactions",
    Icon: ArrowsUpDownIcon,
    path: "/transactions",
  },
  {
    title: "Automations",
    Icon: PlayIcon,
    path: "/automations",
  },
  {
    title: "Templates",
    Icon: CubeTransparentIcon,
    path: "/templates",
  },
  {
    title: "Playground",
    Icon: PuzzlePieceIcon,
    path: "/playground",
  },
  {
    title: "Address Book",
    Icon: BookOpenIcon,
    path: "/address-book",
  },
  {
    title: "Team",
    Icon: UsersIcon,
    path: "/team",
  },
  {
    title: "Settings",
    Icon: Cog6ToothIcon,
    path: "/settings",
  },
  {
    title: "Setup Progress (soon)",
    Icon: ArrowPathIcon,
    path: "/setup-progress",
    disabled: true,
  },
];

const countClasses =
  "flex h-6 w-6 items-center justify-center rounded-md bg-information px-2 py-1 text-xs text-information group-[.active]:!bg-action-primary group-[.active]:!text-action-secondary";

const navClasses =
  "flex items-center space-x-3 px-2 py-2.5 text-action-tertiary text-sm";

const getNavClasses = ({
  isActive,
  disabled,
}: {
  isActive: boolean;
  disabled?: boolean;
}) =>
  twMerge(
    navClasses,
    isActive && "group active !text-action-primary",
    disabled && "!text-action-tertiary-disabled pointer-events-none",
  );

export const Sidebar = () => {
  const { userInfo } = useCurrentMember();
  const navigate = useNavigate();

  const userName = useMemo(
    () => userInfo?.user.firstName + " " + userInfo?.user.lastName,
    [userInfo],
  );
  return (
    <div className="flex h-full w-70 flex-col space-y-6 border-r border-r-primary bg-action-tertiary p-5">
      <LogoIcon />
      <div className="flex flex-col space-y-2 border-y border-secondary py-6">
        <LinkOrganization to="/builder" className="flex items-center space-x-2">
          <Button
            size="sm"
            variant="outlined"
            className="flex !h-9 w-full items-center border-information"
            LeftIcon={<WaveIcon className="h-7 w-7" />}
          >
            <span className="text-sm font-semibold text-body">
              Flow Builder
            </span>
          </Button>
        </LinkOrganization>
      </div>
      <div className="flex flex-col space-y-1">
        {navLinks.map(({ title, Icon, count, path, disabled }) => (
          <NavLinkOrganization
            className={({ isActive }) => getNavClasses({ isActive, disabled })}
            key={title}
            to={path}
          >
            <Icon className="h-5 w-5" />
            <span className="flex-1 font-semibold">{title}</span>
            {!!count && <span className={countClasses}>{count}</span>}
          </NavLinkOrganization>
        ))}
      </div>
      <div className="!mt-auto flex items-center justify-start !space-x-2 py-1">
        <Avatar size="sm" />
        <span className="flex-1 !text-sm">{userName}</span>
        <button onClick={() => navigate("/logout")}>
          <ArrowRightEndOnRectangleIcon className="size-6 !fill-icon-primary" />
        </button>
      </div>
    </div>
  );
};
