import { UserInfo } from "../../ui/components/UserInfo.tsx";
import { Badge, Button } from "../../ui/index.ts";
import { formatDateV2 } from "../../utils/index.ts";
import { Request, TableDataHookResponse } from "../types.ts";
import { ChevronDoubleRightIcon, UserIcon } from "@heroicons/react/24/outline";
import React from "react";

export const useRequestsTableData = (): TableDataHookResponse<Request> => {
  return {
    columns: [
      {
        accessorKey: "initiator",
        header: () => "Initiator",
        cell: ({ row }) => (
          <UserInfo
            avatarSize="md"
            name={row?.original.initiator.userName}
            metaInfo={
              <span className="text-xs font-medium text-muted">
                {row?.original.initiator.email}
              </span>
            }
          />
        ),
        enableSorting: false,
      },
      {
        accessorKey: "requestType",
        header: () => "Type",
        cell: ({ row }) => {
          return (
            <Badge RenderIcon={UserIcon} label={row.original.requestType} />
          );
        },
        enableSorting: false,
      },
      {
        accessorKey: "date",
        header: () => "Date & Time",
        cell: () => (
          <div className="flex flex-col space-y-1">
            <span className="text-sm text-body">
              {formatDateV2(new Date(), "h:mm aa")}
            </span>
            <span className="text-xs font-medium text-muted">
              {formatDateV2(new Date())}
            </span>
          </div>
        ),
        enableSorting: false,
      },
      {
        accessorKey: "action",
        header: () => "",
        cell: () => (
          <div className="flex justify-end">
            <Button variant="outlined" size="xs" className="border-action">
              <ChevronDoubleRightIcon className="size-4" />
            </Button>
          </div>
        ),
        enableSorting: false,
      },
    ],
    data: [],
  };
};
