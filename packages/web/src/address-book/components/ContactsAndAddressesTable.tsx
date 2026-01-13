import { GetOrgContactsQuery } from "../../gql/generated/graphql.ts";
import { LinkOrganization } from "../../organization/index.ts";
import { CopyButton } from "../../ui/components/CopyButton.tsx";
import { EmptyState } from "../../ui/components/EmptyState.tsx";
import { TabVariants } from "../../ui/components/Tabs.types.tsx";
import { Tooltip } from "../../ui/components/Tooltip";
import { UserInfo } from "../../ui/components/UserInfo.tsx";
import { Badge, Button, InputText, Table, Tabs } from "../../ui/index.ts";
import { noop } from "../../utils/hooks/helper.ts";
import { truncate } from "../../utils/strings.ts";
import { OrgContact } from "../hooks/useOrganizationContacts.ts";
import { OrgWalletsGroup } from "../hooks/useOrganizationWalletGroups.ts";
import { OrgWallet } from "../hooks/useOrganizationWallets.ts";
import {
  getNetworkByChainId,
  SUPPORTED_NETWORKS,
} from "@fountain/protocol-sdk/src/networks/networks.ts";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId.ts";
import {
  CheckIcon,
  ChevronDoubleRightIcon,
  UserGroupIcon,
  UserIcon,
} from "@heroicons/react/16/solid";
import { MagnifyingGlassIcon, PlusIcon } from "@heroicons/react/24/outline";
import { ColumnDef } from "@tanstack/react-table";
import { ChangeEvent, useState } from "react";

//
// #region ADDRESS_TABLE_COLUMNS
//

const ADDRESS_TABLE_COLUMNS: ColumnDef<
  OrgWallet & { groups: OrgWalletsGroup[] }
>[] = [
  {
    accessorFn: (row) => `${row.name} ${row.address}`,
    id: "address",
    header: () => "Address",
    cell: ({ row }) => (
      <div className="flex flex-col space-y-1">
        <span className="text-sm font-medium text-body">
          {row.original.name}
        </span>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-body">
            {truncate(row.original.address)}
          </span>
          <CopyButton content={row.original.address} />
        </div>
      </div>
    ),
    enableSorting: false,
  },
  {
    accessorFn: (row) =>
      `${row.contact.firstName} ${row.contact.lastName} ${row.contact.email}`,
    id: "contact",
    header: () => "Contact Info",
    cell: ({ row }) => (
      <div className="flex flex-col space-y-1">
        <span className="text-sm text-body">
          {row.original.contact.firstName} {row.original.contact.lastName}
        </span>
        <span className="text-xs font-medium text-muted">
          {row.original.contact.email}
        </span>
      </div>
    ),
    enableSorting: false,
  },
  {
    accessorFn: (row) => (row.contact.orgName ? "Company" : "Individual"),
    id: "type",
    header: () => "Type",
    cell: ({ row }) => {
      const isCompanyContact = Boolean(row.original.contact.orgName);
      return (
        <Badge
          RenderIcon={isCompanyContact ? UserGroupIcon : UserIcon}
          label={isCompanyContact ? "Company" : "Individual"}
        />
      );
    },
    enableSorting: false,
  },
  {
    accessorKey: "chainIds",
    header: () => "Networks",
    cell: ({ row }) => {
      const networks = row.original.chainIds.includes(ChainId.ANY_CHAIN_ID)
        ? SUPPORTED_NETWORKS
        : row.original.chainIds.map((chainId) => getNetworkByChainId(chainId));

      return (
        // TODO: need to dynamically adjust spacing when we add more networks so the icons don't overflow
        <div className="relative flex max-w-full items-center gap-2">
          {networks.map((network) => (
            <Tooltip title={network.name} key={network.chainId}>
              <img
                src={network.logoUrl}
                alt={network.name}
                className={"h-6 w-6 min-w-6"}
              />
            </Tooltip>
          ))}
        </div>
      );
    },
    enableSorting: false,
    enableGlobalFilter: false,
  },
  {
    accessorFn: (row) => row.groups.map((group) => group.name).join(", "),
    id: "groups",
    header: () => "Groups",
    cell: ({ row }) => {
      const { groups } = row.original;
      return (
        <div className="flex items-center gap-2xs">
          {groups.slice(0, 3).map((group) => (
            <Badge label={group.name} key={group.id} />
          ))}
          {groups.length > 3 && (
            <span className="text-sm font-medium text-muted">
              +{groups.length - 3} groups
            </span>
          )}
        </div>
      );
    },
    enableSorting: false,
  },
  {
    accessorKey: "signing",
    header: () => "Signing",
    cell: () => {
      return <CheckIcon className="size-4 text-success" />;
    },
    enableSorting: false,
    enableGlobalFilter: false,
  },
  {
    accessorKey: "depositDest",
    header: () => "Deposit Dest.",
    cell: () => {
      return <CheckIcon className="size-4 text-success" />;
    },
    enableSorting: false,
    enableGlobalFilter: false,
  },
  {
    accessorKey: "action",
    header: () => "",
    cell: ({ row }) => (
      <div className="flex justify-end">
        <LinkOrganization to={`/address-book/address/${row.original.walletId}`}>
          <Button variant="outlined" size="xs" className="border-action">
            <ChevronDoubleRightIcon className="size-4" />
          </Button>
        </LinkOrganization>
      </div>
    ),
    enableSorting: false,
    enableGlobalFilter: false,
  },
];

//
//#endregion ADDRESS_TABLE_COLUMNS
//#region CONTACTS_TABLE_COLUMNS
//

const CONTACTS_TABLE_COLUMNS: ColumnDef<
  GetOrgContactsQuery["contacts"][number]
>[] = [
  {
    accessorFn: (row) => `${row.firstName} ${row.lastName}`,
    id: "name",
    header: () => "Name",
    cell: ({ row }) => (
      <UserInfo name={`${row.original.firstName} ${row.original.lastName}`} />
    ),
    enableSorting: false,
  },
  {
    accessorKey: "email",
    header: () => "Email",
    cell: ({ row }) => (
      <span className="text-sm text-body">{row.original.email}</span>
    ),
    enableSorting: false,
  },
  {
    accessorFn: (row) => (row.orgName ? "Company" : "Individual"),
    id: "type",
    header: () => "Type",
    cell: ({ row }) => {
      const isCompanyContact = Boolean(row.original.orgName);
      return (
        <Badge
          RenderIcon={isCompanyContact ? UserGroupIcon : UserIcon}
          label={isCompanyContact ? "Company" : "Individual"}
        />
      );
    },
    enableSorting: false,
  },
  {
    accessorKey: "description",
    header: () => "Description",
    cell: () => (
      <p className="text-sm font-medium text-muted">No Description</p>
    ),
    enableSorting: false,
    enableGlobalFilter: false,
  },
  {
    accessorKey: "action",
    header: () => "",
    cell: ({ row }) => (
      <div className="flex justify-end">
        <LinkOrganization
          to={`/address-book/contact/${row.original.contactId}`}
        >
          <Button variant="outlined" size="xs" className="border-action">
            <ChevronDoubleRightIcon className="size-4" />
          </Button>
        </LinkOrganization>
      </div>
    ),
    enableSorting: false,
    enableGlobalFilter: false,
  },
];

//
// #endregion CONTACTS_TABLE_COLUMNS
//

const internalAndExternalTableTabs = [
  {
    label: "Contacts",
  },
  {
    label: "Addresses",
  },
];

export const ContactsAndAddressesTable = ({
  wallets,
  contacts,
}: {
  contacts: Array<OrgContact>;
  wallets: Array<OrgWallet & { groups: OrgWalletsGroup[] }>;
}) => {
  const [activeTabIndex, setActiveTabIndex] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm?.(e.target.value);
  };

  return (
    <div className="h-full">
      <div className="flex flex-col space-y-4">
        <div className="flex items-center space-x-6">
          <Tabs
            classes={{
              root: "flex-none",
            }}
            variant={TabVariants.CONTAINED}
            tabs={internalAndExternalTableTabs}
            activeTabIndex={activeTabIndex}
            onTabClick={setActiveTabIndex}
          />
          <InputText
            className="h-8 flex-1"
            leftIcon={
              <MagnifyingGlassIcon className="size-5 text-action-tertiary-disabled" />
            }
            value={searchTerm}
            placeholder={
              !searchTerm ? "Search by Name, Wallet or Address..." : ""
            }
            onChange={handleSearchChange}
          />
        </div>

        {activeTabIndex === 0 && !!contacts.length && (
          <Table
            columns={CONTACTS_TABLE_COLUMNS}
            data={contacts}
            searchTerm={searchTerm}
          />
        )}
        {activeTabIndex === 1 && !!wallets.length && (
          <Table
            columns={ADDRESS_TABLE_COLUMNS}
            data={wallets}
            searchTerm={searchTerm}
          />
        )}
      </div>
      {((!wallets.length && activeTabIndex === 1) ||
        (!contacts.length && activeTabIndex === 0)) && (
        <div className="w-full py-12">
          <EmptyState
            title={`No Contacts yet`}
            subTitle="Currently you don’t have any external contacts yet, get started by adding your first one."
            actions={[
              <LinkOrganization to="/address-book/create-contact">
                <Button
                  onClick={noop}
                  size="sm"
                  LeftIcon={<PlusIcon className="size-4" />}
                >
                  Add Contact
                </Button>
              </LinkOrganization>,
            ]}
          />
        </div>
      )}
    </div>
  );
};
