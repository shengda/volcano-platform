import { FunctionComponent, ReactNode } from "react";

export enum SelectOptionType {
  SELECT_ALL_CONTACTS = "SELECT_ALL_CONTACTS",
  SELECT_ALL_INTERNAL_ADDRESS = "SELECT_ALL_INTERNAL_ADDRESS",
  SELECT_ALL_EXTERNAL_ADDRESS = "SELECT_ALL_EXTERNAL_ADDRESS",
  INTERNAL_ADDRESS = "INTERNAL_ADDRESS",
  EXTERNAL_ADDRESS = "EXTERNAL_ADDRESS",
  CONTACT = "CONTACT",
  GROUP = "GROUP",
  GROUP_ADDRESS = "GROUP_ADDRESS",
  ACCOUNT = "ACCOUNT",
}

export const selectAllOptionTypes = [
  SelectOptionType.SELECT_ALL_CONTACTS,
  SelectOptionType.SELECT_ALL_INTERNAL_ADDRESS,
  SelectOptionType.SELECT_ALL_EXTERNAL_ADDRESS,
];

export type Account = {
  name: string;
  address: string;
};

export type Option = {
  name?: string;
  address?: string;
  image?: string;
  Icon?: FunctionComponent<{ className?: string }>;
  type: SelectOptionType;
  label: ReactNode | string;
  value: string;
  isTeamMember?: boolean;
  accounts?: Account[];
  isSelected?: boolean;
  groupAddress?: Address[];
};

export type AddressAndContactSelect = {
  type: SelectOptionType;
  name: string;
  address: string;
  image?: string;
  isTeamMember?: boolean;
  accounts?: Account[];
};

export type Address = {
  type: SelectOptionType;
  name: string;
  address: string;
};

export type GroupSelect = {
  groupName: string;
  totalAddress?: number;
  groupAddress?: Address[];
};
