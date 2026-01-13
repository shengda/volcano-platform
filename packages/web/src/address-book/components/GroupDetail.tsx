import { LinkOrganization } from "../../organization/index.ts";
import { CopyButton } from "../../ui/components/CopyButton.tsx";
import { UserInfo } from "../../ui/components/UserInfo.tsx";
import { Avatar, Badge, Button, Card, TableWrapper } from "../../ui/index.ts";
import { truncate } from "../../utils/strings.ts";
import { OrgWalletsGroup } from "../hooks/useOrganizationWalletGroups.ts";
import { AddAddressesDialog } from "./AddAddressDialog.tsx";
import { ChevronDoubleRightIcon, UserIcon } from "@heroicons/react/16/solid";
import { UserGroupIcon, UserPlusIcon } from "@heroicons/react/24/outline";
import { ColumnDef } from "@tanstack/react-table";
import { useState } from "react";

const COLUMNS: ColumnDef<OrgWalletsGroup["wallets"][number]>[] = [
  {
    accessorFn: (row) =>
      `${row.contact.firstName} ${row.contact.lastName} ${row.contact.email}`,
    id: "contact",
    header: () => "Contact",
    cell: ({ row }) => (
      <UserInfo
        avatarSize="md"
        name={`${row?.original?.contact?.firstName} ${row?.original?.contact?.lastName}`}
        metaInfo={
          <span className="text-xs font-medium text-muted">
            {row?.original?.contact.email}
          </span>
        }
      />
    ),
  },
  {
    accessorKey: "type",
    header: () => "Type",
    cell: ({ row }) => {
      const isInternalContact =
        row?.original?.contact.__typename === "InternalContact";
      return (
        <Badge
          RenderIcon={UserIcon}
          label={isInternalContact ? "Internal" : "External"}
        />
      );
    },
    enableSorting: false,
  },
  {
    accessorFn: (row) => `${row.name} ${row.address}`,
    id: "wallet",
    header: () => "Wallet",
    cell: ({ row }) => (
      <div className="flex flex-col space-y-1">
        <span className="text-sm font-medium text-body">
          {row?.original?.name}
        </span>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-body">
            {truncate(row?.original?.address)}
          </span>
          <CopyButton content={row.original.address} />
        </div>
      </div>
    ),
  },
  {
    accessorKey: "action",
    header: () => "",
    cell: ({ row }) => (
      <div className="flex justify-end space-x-3">
        <LinkOrganization to={`/address-book/address/${row.original.walletId}`}>
          <Button variant="outlined" size="xs" className="border-action">
            <ChevronDoubleRightIcon className="size-4" />
          </Button>
        </LinkOrganization>
      </div>
    ),
  },
];

export const GroupDetail = ({ group }: { group: OrgWalletsGroup }) => {
  const [modalOpen, setModalOpen] = useState(false);
  return (
    <div className="flex flex-col space-y-5">
      <Card className="flex items-center gap-xs">
        <Avatar
          size="md"
          renderPlaceholder={() => (
            <UserGroupIcon className="text-icon-tertiary" />
          )}
        />
        <div>
          <p className="text-lg font-medium text-headings">{group.name}</p>
          <p className="text-sm font-medium text-muted">
            Wallets: {group.wallets.length}
          </p>
        </div>
      </Card>
      <TableWrapper
        columns={COLUMNS}
        data={group.wallets}
        actions={[
          <Button
            variant="outlined"
            size="base"
            className="border-action"
            LeftIcon={<UserPlusIcon className="size-5" />}
            onClick={() => setModalOpen(true)}
          >
            Modify Addresses
          </Button>,
        ]}
        emptyStateTitle="No Addresses in Group yet"
        emptyStateSubTitle="Currently you don’t have any addresses in group yet, get started by adding your first one."
      />
      <AddAddressesDialog
        open={modalOpen}
        group={group}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
};
