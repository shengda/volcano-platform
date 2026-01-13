import { ChevronDownIcon } from "@heroicons/react/16/solid";
import { type Table as TanstackTable, flexRender } from "@tanstack/react-table";
import { FC } from "react";
import { twMerge } from "tailwind-merge";
import { JsonObject } from "type-fest";

type TableProps<T> = {
  table: TanstackTable<T>;
  expanded?: (props: { row: T }) => React.ReactNode;
  className?: string;
};

const DefaultExpanded: FC<{ row: unknown }> = ({ row }) => {
  return (
    <div className="border-grey-500 bg-grey-400 flex w-full flex-wrap rounded border border-solid p-4 font-mono">
      <code>
        <pre>{JSON.stringify(row as JsonObject, null, 4)}</pre>
      </code>
    </div>
  );
};

/**
 * @deprecated
 * @description This component is deprecated, please use the new Sidebar component instead.
 */

export function OldTableDoNotUse<T>({
  table,
  expanded: Expanded = DefaultExpanded,
  className,
}: TableProps<T>): React.ReactNode {
  return (
    <table className={twMerge("border-collapse", className)}>
      <thead>
        {table.getHeaderGroups().map((headerGroup, index) => (
          <tr key={`${index}-${headerGroup.id}`}>
            {headerGroup.headers.map((header, i) => (
              <th
                className={twMerge(
                  "p-2 text-left text-base font-normal text-[#6C7EA0]",
                  "bg-[#F2F6FE]",
                  i === 0 && "rounded-l-lg pl-4",
                  i === headerGroup.headers.length - 1 && "rounded-r-lg pr-4",
                )}
                key={`${i}-${header.id}`}
                colSpan={header.colSpan}
              >
                <div className="flex h-full items-center justify-between">
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
                  {i !== headerGroup.headers.length - 1 && (
                    <div className="h-4 w-[1px] bg-gray-300" />
                  )}
                </div>
              </th>
            ))}
          </tr>
        ))}
      </thead>
      <tbody className="p-3">
        <tr className="p-4">
          <th className="p-2"></th>
        </tr>
      </tbody>
      <tbody className="mt-3 overflow-hidden rounded-xl shadow-[0_0_0_1px_#E8ECF4]">
        {table.getRowModel().rows.map((row, i) => (
          <>
            <tr key={`${i}-${row.id}`}>
              {row.getVisibleCells().map((cell, index) => (
                <th key={`${index}-${cell.id}`} className="p-3 text-left">
                  <div className="flex items-center justify-between">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    {index !== row.getVisibleCells().length - 1 && (
                      <div className="h-4 w-[1px] bg-gray-300" />
                    )}
                  </div>
                </th>
              ))}
              {row.getCanExpand() && (
                <th>
                  <button
                    className="bg-grey-100 border-grey-300 rounded-lg border border-solid p-3"
                    onClick={() => row.toggleExpanded()}
                  >
                    <ChevronDownIcon
                      className={twMerge(row.getIsExpanded() && "rotate-180")}
                    />
                  </button>
                </th>
              )}
            </tr>
            {row.getIsExpanded() && (
              <tr>
                <th colSpan={table.getAllColumns().length + 1}>
                  <Expanded row={row.original} />
                </th>
              </tr>
            )}
          </>
        ))}
      </tbody>
    </table>
  );
}
