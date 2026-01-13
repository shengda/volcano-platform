import { Button, TableWrapper } from "../../ui/index.ts";
import { cardClasses } from "../../utils/constants.ts";
import { noop } from "../../utils/hooks/helper.ts";
import { useGetUserGroupsTableData } from "../hooks/useGetUserGroupsTableData.tsx";
import { FolderPlusIcon } from "@heroicons/react/24/outline";
import React from "react";

type Props = {
  searchTerm?: string;
  onSearchChange: (val: string) => void;
};

export const UserGroups = ({ searchTerm, onSearchChange }: Props) => {
  const { columns, data } = useGetUserGroupsTableData({
    onActionClick: noop,
    onDelete: noop,
  });
  return (
    <TableWrapper
      hideSearch
      hidePagination
      classes={{
        root: cardClasses,
      }}
      columns={columns}
      data={data}
      searchTerm={searchTerm}
      onSearchTermChange={onSearchChange}
      emptyStateTitle="No User Groups"
      emptyStateActions={[
        <Button size="sm" LeftIcon={<FolderPlusIcon className="size-4" />}>
          Add Group
        </Button>,
      ]}
    />
  );
};
