import { ContactType } from "../gql/generated/graphql";
import { BadgeTheme } from "../ui";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { ColumnDef } from "@tanstack/react-table";
import { ReactNode } from "react";

export enum ContactEntity {
  INDIVIDUAL = "Individual",
  COMPANY = "Company",
}

export enum TransactionType {
  AUTOMATION = "AUTOMATION",
  POLICY = "POLICY",
}
export enum ActionType {
  CREATE = "CREATE",
  CANCEL = "CANCEL",
}

export enum TransactionStatus {
  PENDING = "PENDING",
  SIGNED = "SIGNED",
  EXECUTE = "EXECUTE",
}

export enum RequestType {
  EDIT_CONTACT = "Edit Contact",
  EDIT_ADDRESS = "Edit Address",
  ADD_ADDRESS = "Add Address",
}

export type Contact = {
  name: string;
  email: string;
  contactEntity?: ContactEntity;
  contactType: ContactType;
  description: string;
};

export type Address = {
  walletName: string;
  userName: string;
  walletAddress: string;
  email: string;
  form: ContactEntity;
  groups: string[];
  signing: boolean;
  depositDest: boolean;
};

type Member = {
  userName: string;
  walletAddress: string;
};

export type AddressGroup = {
  groupName: string;
  totalAddresses: number;
  type: ContactType;
  members: Member[];
  description: string;
};

export type Request = {
  initiator: {
    userName: string;
    email: string;
    image?: string;
  };
  requestType: RequestType;
  date: Date;
};

export type WalletDetail = {
  owner?: string;
  walletName: string;
  metaMaskName: string;
  wallerAddress: string;
  signingCapability: string;
  depositDestination: string;
  groups: string[];
  id: string;
  chainIds: ChainId[];
};

export type Transaction = {
  safeName: string;
  walletAddress: string;
  type: TransactionType;
  action: ActionType;
  triggersCount: string;
  tasksCount: string;
  date: Date;
  status: TransactionStatus;
};

type IconProps = { width: number; height: number; className: string };

type MapInfo = {
  label?: string;
  value?: string;
  Icon?: (props: Readonly<IconProps>) => ReactNode;
  theme?: BadgeTheme;
};

export type AddContactFormDataType = {
  contactType: ContactType;
  contactEntity: ContactEntity;
  firstName: string;
  lastName: string;
  email?: string;
  description?: string;
  companyName?: string;
  companyAddress?: string;
};

export type AddWalletFormDataType = {
  walletName: string;
  walletAddress: string;
  groups: string[];
  signing: string;
  depositDestination: string;
  chainIds: ChainId[];
};

export type AddAddressFormData = AddWalletFormDataType & {
  contact: string;
};

export type AddGroupFormData = {
  groupName: string;
  walletAddressToGroup: string[];
  description?: string;
};

export type Group = {
  contactName: string;
  contactEmail: string;
  contactImage?: string;
  type: ContactType;
  walletName: string;
  walletAddress: string;
};

export type GroupAddress = {
  id: string;
  walletName: string;
  userName: string;
  walletAddress: string;
  email: string;
  contactType?: ContactType;
  isSelected?: boolean;
};

export type GeneralizeMapType = Record<string, MapInfo>;

export type TableDataHookResponse<T> = {
  type?: string;
  columns: ColumnDef<T>[];
  data: T[];
};

export type WalletForm = {
  walletName: string;
  walletAddress: string;
  chainIds: ChainId[];
  groups: string[];
};
