import { TableDataHookResponse } from "../../address-book/types.ts";
import { UserInfo } from "../../ui/components/UserInfo.tsx";
import { Button } from "../../ui/index.ts";
import { Group } from "../types.ts";
import { ChevronDoubleRightIcon } from "@heroicons/react/24/outline";
import React from "react";

type Params = {
  onActionClick: () => void;
  onDelete: () => void;
};

export const useGetUserGroupsTableData = ({
  onActionClick,
  onDelete,
}: Params): TableDataHookResponse<Group> => {
  return {
    columns: [
      {
        accessorKey: "groupName",
        header: () => "Groups",
        cell: ({ row }) => (
          <div className="flex flex-col space-y-1">
            <span className="text-sm text-body">
              {row?.original?.groupName}
            </span>
            <span className="text-xs font-medium text-muted">
              {`${row?.original?.members.length} members`}
            </span>
          </div>
        ),
        enableSorting: false,
      },
      {
        accessorKey: "member",
        header: () => "Member",
        cell: ({ row }) => {
          const members = row?.original.members;
          return (
            <div className="flex items-center space-x-4">
              {members.slice(0, 5).map((member) => (
                <UserInfo
                  classes={{
                    userName: "text-xs font-medium",
                  }}
                  key={`${member.firstName} ${member.lastName}`}
                  avatarSize="xs"
                  name={`${member.firstName} ${member.lastName}`}
                />
              ))}
              {members?.length > 5 && (
                <span className="text-xs text-body">{`+${
                  members.length - 5
                } More`}</span>
              )}
            </div>
          );
        },
        enableSorting: false,
      },
      {
        accessorKey: "action",
        header: () => "",
        cell: () => (
          <div className="flex justify-end space-x-3">
            <Button
              onClick={onDelete}
              variant="outlined"
              size="xs"
              className="border-error"
            >
              Delete
            </Button>
            <Button
              onClick={onActionClick}
              variant="outlined"
              size="xs"
              className="border-action"
            >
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
