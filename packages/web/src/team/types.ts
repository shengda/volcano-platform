export type TabComponentsCommonProps = {
  searchTerm?: string;
  onSearchChange: (val: string) => void;
};

export enum MemberStatus {
  ACTIVE = "Active",
  DEACTIVATED = "Deactivated",
  PENDING = "Pending",
  FROZEN = "Frozen",
}

export type TempMemberType = {
  firstName: string;
  lastName: string;
  email?: string;
};

export type TeamAndGroupMember = {
  member: TempMemberType;
  groups?: string[];
  role: string;
  status: MemberStatus;
};

export type Group = {
  members: string[] | TempMemberType[];
  groupName: string;
  notes?: string;
};

export type Invitation = {
  memberEmail: string;
  role: string;
};

export type Network = {
  symbolSrc?: string;
  name: string;
};

export type MemberContact = {
  walletName: string;
  walletAddress: string;
  network: Network;
  depositDest?: boolean;
  signing?: boolean;
};

export type MemberDetailType = {
  name: string;
  email: string;
  role: string;
  status: MemberStatus;
  groups: string[];
  contacts: MemberContact[];
  attachedAccounts: AttachedAccount[];
};

export type Account = {
  name: string;
  address: string;
};

export type Delegates = {
  name: string;
  address: string;
};

export type Owner = {
  name: string;
  image?: string;
  walletAddress?: string;
};

export type AttachedAccount = {
  account: Account;
  owners: Owner[];
  network: Network;
  role: string;
  status: MemberStatus;
};

export type GroupDetailFormData = {
  groupName: string;
  notes?: string;
  members: string[];
};

export type RuleGroup = {
  groupName: string;
  delegates: Account[];
  network: Network;
  rulesData: RuleGroupTableData[];
};

export type RuleGroupTableData = {
  greaterThanCount: number;
  ownerApprovalCount: number;
  timePeriod: string;
  networkName: string;
};

export type TransactionDetail = {
  accountName: string;
  accountAddress: string;
  network: Network;
  status: MemberStatus;
  owners: Owner[];
  ruleGroups: RuleGroup[];
};
