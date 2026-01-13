import { ChevronUpIcon, ChevronDownIcon } from "@heroicons/react/24/outline";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";
import React, { Fragment } from "react";
import { twMerge } from "tailwind-merge";

export type TableProps<T> = {
  /** Table Columns */
  columns: ColumnDef<T>[];
  /** Table Rows data */
  data: T[];
  /** Table data search term */
  searchTerm?: string;
  /** On search term change */
  onSearchTermChange?: (val: string) => void;
  /** On click the entire row */
  onClickRow?: (row: T) => void;
  /** To hide header */
  hideHeader?: boolean;
  defaultSorting?: SortingState;
  classes?: {
    /** Root container classNames */
    root?: string;
    /** Table container classNames */
    table?: string;
    /** Table head classNames */
    head?: string;
    /** Table header cell classNames */
    headerCell?: string;
    /** Table body classNames */
    body?: string;
    /** Table body row classNames */
    tableRow?: string;
    /** Table body cell classNames */
    rowCell?: string;
    rowCellFn?: (rowEntry: T) => string;
  };
};

export const Table = <T,>({
  columns,
  data,
  defaultSorting,
  classes,
  searchTerm = "",
  onClickRow,
  onSearchTermChange,
  hideHeader,
}: Readonly<TableProps<T>>) => {
  const [sorting, setSorting] = React.useState<SortingState>(
    defaultSorting ?? [],
  );

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    onGlobalFilterChange: onSearchTermChange,
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      sorting,
      globalFilter: searchTerm,
    },
  });

  return (
    <div
      className={twMerge(
        "flex h-full flex-1 flex-col space-y-4",
        classes?.root,
      )}
    >
      <table className={twMerge("w-full", classes?.table)}>
        {!hideHeader && (
          <thead className={twMerge("bg-secondary", classes?.head)}>
            {table.getHeaderGroups().map((headerGroup) => {
              return (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header, i) => {
                    const isFirstCell = i === 0;
                    const isLastCell = i === headerGroup.headers.length - 1;
                    const headerClasses = twMerge(
                      "py-2 px-3 text-left text-xs font-semibold text-muted",
                      isFirstCell && "pl-4 rounded-l",
                      isLastCell && "pr-4 rounded-r",
                      classes?.headerCell,
                    );
                    const isSortingEnabled = header.column.getCanSort();
                    const isAscSortOrder =
                      header.column.getNextSortingOrder() === "desc";
                    const isDescSortOrder =
                      header.column.getNextSortingOrder() === "asc";

                    return (
                      <th key={header.id} className={headerClasses}>
                        {!header.isPlaceholder && (
                          <div
                            tabIndex={1}
                            onClick={header.column.getToggleSortingHandler()}
                            className={twMerge(
                              "flex items-center space-x-1",
                              isSortingEnabled && "cursor-pointer select-none",
                              !isSortingEnabled && "pointer-events-none",
                            )}
                          >
                            {flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}
                            {isSortingEnabled && (
                              <div className="flex h-4 w-4 flex-col items-center justify-center">
                                <ChevronUpIcon
                                  className={twMerge(
                                    "size-2 text-muted",
                                    isAscSortOrder && "!text-body",
                                  )}
                                />
                                <ChevronDownIcon
                                  className={twMerge(
                                    "size-2 text-muted",
                                    isDescSortOrder && "!text-body",
                                  )}
                                />
                              </div>
                            )}
                          </div>
                        )}
                      </th>
                    );
                  })}
                </tr>
              );
            })}
          </thead>
        )}
        <tbody className="h-full w-full">
          <tr>
            <td className="py-2" />
          </tr>
          {table.getRowModel().rows.map((row, i) => {
            const isLastRow = i === table.getRowModel().rows.length - 1;
            return (
              <Fragment key={row.id}>
                <tr
                  className={twMerge(
                    isLastRow && "last-row group",
                    onClickRow && "cursor-pointer hover:bg-gray-50",
                    classes?.tableRow,
                  )}
                  onClick={() => onClickRow?.(row.original)}
                >
                  {row.getVisibleCells().map((cell, i) => {
                    const isFirstCell = i === 0;
                    const isLastCell = i === row?.getVisibleCells()?.length - 1;
                    const cellClasses = twMerge(
                      "py-4 px-3 border-y border-secondary",
                      isFirstCell &&
                        "pl-4 border-l rounded-l-lg overflow-hidden",
                      isLastCell &&
                        "pr-4 border-r rounded-r-lg overflow-hidden",
                      classes?.rowCell,
                      classes?.rowCellFn?.(row.original),
                    );
                    return (
                      <td key={cell.id} className={cellClasses}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="p-1.5" />
                </tr>
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
