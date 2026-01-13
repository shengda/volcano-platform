import { Button, TableWrapper } from "../../ui/index.ts";
import { noop } from "../../utils/hooks/helper.ts";
import { useRequestsTableData } from "../hooks/useRequestsTableData.tsx";
import { FunnelIcon } from "@heroicons/react/24/outline";
import React from "react";

export const Requests = () => {
  const { data, columns } = useRequestsTableData();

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
      emptyStateTitle="No Requests yet"
      emptyStateSubTitle="Currently you don’t have any external contacts yet, get started by adding your first one."
    />
  );
};
