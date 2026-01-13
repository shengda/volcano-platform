import { Button, TableWrapper } from "../../ui/index.ts";
import { noop } from "../../utils/hooks/helper.ts";
import { useDeactivatedContactsTableData } from "../hooks/useDeactivatedContactsTableData.tsx";
import { FunnelIcon } from "@heroicons/react/24/outline";
import React from "react";

export const Deactivated = () => {
  const { data, columns } = useDeactivatedContactsTableData();

  return (
    <TableWrapper
      columns={columns}
      data={data}
      wrapperClasses={{
        searchBar: "h-8",
      }}
      actions={[
        <Button
          onClick={noop}
          size="xs"
          className="!h-8"
          LeftIcon={<FunnelIcon className="size-4" />}
          variant="outlined"
        >
          Filter
        </Button>,
      ]}
      emptyStateTitle="No Deactivated Contacts yet"
      emptyStateSubTitle="Currently you don’t have any external contacts yet, get started by adding your first one."
    />
  );
};
