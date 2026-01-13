import { LinkOrganization } from "../../organization/index.ts";
import { Badge, Button, TableWrapper } from "../../ui/index.ts";
import { truncate } from "../../utils/strings.ts";
import {
  OrgWalletsGroup,
  useOrganizationWalletGroups,
} from "../hooks/useOrganizationWalletGroups.ts";
import { Arrays } from "@fountain/common/src/Arrays.ts";
import {
  ChevronDoubleRightIcon,
  UserIcon,
  UserPlusIcon,
  UsersIcon,
} from "@heroicons/react/16/solid";
import { ColumnDef } from "@tanstack/react-table";

const COLUMNS: ColumnDef<OrgWalletsGroup>[] = [
  {
    accessorKey: "address",
    header: () => "Address",
    cell: ({ row }) => (
      <div className="flex flex-col space-y-1">
        <span className="text-sm font-medium text-body">
          {row?.original?.name}
        </span>
        <span className="text-sm text-muted">
          {`${row?.original?.wallets.length} Address`}
        </span>
      </div>
    ),
    enableSorting: false,
  },
  {
    accessorKey: "type",
    header: () => "Type",
    cell: ({ row }) => {
      const contactsTypenames = Arrays.getUniqueValues(
        row.original.wallets.map((c) => c.contact).map((c) => c.__typename),
      );

      if (contactsTypenames.length === 2) {
        return <Badge RenderIcon={UsersIcon} label="Mixed" />;
      }

      if (contactsTypenames.includes("ExternalContact")) {
        return <Badge RenderIcon={UserPlusIcon} label="External" />;
      }

      return <Badge RenderIcon={UserIcon} label={"Internal"} />;
    },
    enableSorting: false,
  },
  {
    accessorKey: "members",
    header: () => "Members",
    cell: ({ row }) => {
      const members = row?.original?.wallets.map((wallet) => ({
        ...wallet.contact,
        address: wallet.address,
      }));
      const showLabel = members?.length > 3;
      const membersToShow = showLabel ? members.slice(0, 3) : members;
      return (
        <div className="flex items-center gap-2xs">
          {membersToShow.map((member) => (
            <div
              key={member?.email}
              className="w-ma flex w-max items-center justify-center space-x-1 rounded-md bg-secondary p-1 px-3"
            >
              <span className="text-xs text-body">
                {`${member?.firstName} ${member?.lastName}`}
              </span>
              <span className="text-action-secondary">|</span>
              <span className="text-xs text-body">
                {truncate(member?.address)}
              </span>
            </div>
          ))}
          {showLabel && (
            <span className="flex items-center p-1 text-xs text-muted">
              {`+${members?.length - 3} Address...`}
            </span>
          )}
        </div>
      );
    },
    enableSorting: false,
  },
  {
    accessorKey: "description",
    header: () => "Description",
    cell: () => (
      <span className="text-sm font-medium text-muted">No description</span>
    ),
    enableSorting: false,
  },
  {
    accessorKey: "action",
    header: () => "",
    cell: ({ row }) => (
      <div className="flex justify-end">
        <LinkOrganization to={`/address-book/address-group/${row.original.id}`}>
          <Button variant="outlined" size="xs" className="border-action">
            <ChevronDoubleRightIcon className="size-4" />
          </Button>
        </LinkOrganization>
      </div>
    ),
    enableSorting: false,
  },
];

export const AddressGroupsTable = () => {
  const { walletGroups } = useOrganizationWalletGroups();
  return (
    <TableWrapper
      columns={COLUMNS}
      data={walletGroups}
      hideSearch
      emptyStateTitle="No Address Groups yet"
      emptyStateSubTitle="Currently you don’t have any external contacts yet, get started by adding your first one."
    />
  );
};
