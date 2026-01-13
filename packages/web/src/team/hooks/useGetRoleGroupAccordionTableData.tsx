import { TableDataHookResponse } from "../../address-book/types.ts";
import { RuleGroupTableData } from "../types.ts";
import React from "react";

type Params = {
  data?: RuleGroupTableData[];
};

export const useGetRoleGroupAccordionTableData = ({
  data,
}: Params): TableDataHookResponse<RuleGroupTableData> => {
  return {
    columns: [
      {
        accessorKey: "greaterThanCount",
        header: () => "Greater Than",
        cell: ({ row }) => (
          <span className="text-xs text-body">
            {row?.original?.greaterThanCount}{" "}
            <span className="text-muted">{row?.original.networkName}</span>
          </span>
        ),
        enableSorting: false,
      },
      {
        accessorKey: "ownerApprovalCount",
        header: () => "Owner Approval",
        cell: ({ row }) => (
          <span className="text-xs text-body">
            {row?.original?.ownerApprovalCount}
          </span>
        ),
        enableSorting: false,
      },
      {
        accessorKey: "timePeriod",
        header: () => "Time Period",
        cell: ({ row }) => (
          <span className="text-xs text-body">{row?.original?.timePeriod}</span>
        ),
        enableSorting: false,
      },
    ],
    data: data ?? [],
  };
};
