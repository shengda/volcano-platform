import { Checkbox } from "../../ui/components/Checkbox.tsx";
import { CopyButton } from "../../ui/components/CopyButton.tsx";
import { UserInfo } from "../../ui/components/UserInfo.tsx";
import { Badge, Button, Divider, Modal, TableWrapper } from "../../ui/index.ts";
import { truncate } from "../../utils/strings.ts";
import { OrgWalletsGroup } from "../hooks/useOrganizationWalletGroups.ts";
import {
  OrgWallet,
  useOrganizationWallets,
} from "../hooks/useOrganizationWallets.ts";
import { useUpdateGroupAddresses } from "../hooks/useUpdateGroupAddresses.ts";
import { UserIcon, UserPlusIcon } from "@heroicons/react/16/solid";
import { ColumnDef } from "@tanstack/react-table";
import React, { useCallback, useState } from "react";
import { toast } from "sonner";

//
// #region Columns
//

const useAddAddressesTableColumns = (
  selectedRowIds: string[],
  onSelectRow: (val: string) => void,
): ColumnDef<OrgWallet>[] => {
  return [
    {
      accessorKey: "action",
      header: () => "",
      cell: ({ row }) => (
        <div className="flex justify-start space-x-3">
          <Checkbox
            checked={selectedRowIds?.includes(row.original.walletId)}
            onChange={() => onSelectRow(row.original.walletId)}
          />
        </div>
      ),
    },
    {
      accessorKey: "contact",
      header: () => "Contact",
      cell: ({ row }) => (
        <UserInfo
          avatarSize="md"
          name={`${row.original.contact.firstName} ${row.original.contact.lastName}`}
          metaInfo={
            <span className="text-xs font-medium text-muted">
              {row?.original.contact.email}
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
            RenderIcon={isInternalContact ? UserIcon : UserPlusIcon}
            label={isInternalContact ? "Internal" : "External"}
          />
        );
      },
      enableSorting: false,
    },
    {
      accessorKey: "wallet",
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
  ];
};

//
//#endregion Columns
//#region AddAddressesDialog
//

type Props = {
  open?: boolean;
  onClose?: () => void;
  group: OrgWalletsGroup;
};

export const AddAddressesDialog = ({ open, onClose, group }: Props) => {
  const { updateGroupAddresses } = useUpdateGroupAddresses();
  const { wallets } = useOrganizationWallets();
  const [selectedRowIds, setSelectedRowIds] = useState<string[]>(
    group.wallets.map((wallet) => wallet.walletId),
  );
  const handleRowSelect = (id: string) => {
    if (selectedRowIds.includes(id)) {
      setSelectedRowIds((prevState) =>
        prevState.filter((rowId) => rowId !== id),
      );
    } else {
      setSelectedRowIds((prevState) => [...prevState, id]);
    }
  };

  const columns = useAddAddressesTableColumns(selectedRowIds, handleRowSelect);

  const isDisabled = selectedRowIds.length === 0;

  const onAddAddressesClick = useCallback(async () => {
    const res = await updateGroupAddresses({
      groupId: group.id,
      walletIds: selectedRowIds,
    });

    if (res?.addWalletsToGroup) {
      toast.success("Addresses modified successfully");
      onClose?.();
    }
  }, [group.id, selectedRowIds, updateGroupAddresses, onClose]);

  return (
    <Modal
      showCloseButton
      className="flex w-160 flex-col space-y-5 p-5"
      isOpen={open}
      onClose={onClose}
    >
      <div className="flex flex-1 items-center justify-center">
        <span className="text-lg font-semibold">Addresses</span>
      </div>
      <div className="flex flex-col space-y-5">
        <TableWrapper
          searchPlaceholder="Search by Name, Wallet or Address..."
          hideHeader
          columns={columns}
          data={wallets}
          classes={{
            rowCell: "!border-t-0 !border-x-0 !py-0 !px-0 !pb-3.5",
          }}
          wrapperClasses={{
            root: "!space-y-3 p-0",
          }}
        />
        <Divider variant="horizontal" className="w-full" />
        <div className="flex flex-1 items-center space-x-3">
          <Button
            className="flex-1"
            onClick={onAddAddressesClick}
            disabled={isDisabled}
            size="sm"
          >
            Add Addresses
          </Button>
        </div>
      </div>
    </Modal>
  );
};
