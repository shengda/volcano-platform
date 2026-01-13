import { Button } from "./Button.tsx";
import { EmptyState } from "./EmptyState.tsx";
import { InputText } from "./InputText.tsx";
import { Pagination, PaginationProps } from "./Pagination.tsx";
import { Table, TableProps } from "./Table.tsx";
import {
  ArrowDownTrayIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";
import React, { ChangeEvent, Fragment, ReactNode, useState } from "react";
import { twMerge } from "tailwind-merge";

type Props<T> = TableProps<T> & {
  /** Pagination props */
  paginationProps?: PaginationProps;
  /** Search term */
  /** Search placeholder */
  searchPlaceholder?: string;
  /** Pagination visibility */
  hidePagination?: boolean;
  /** Search Input visibility */
  hideSearch?: boolean;
  /** On Export Click */
  onExport?: () => void;
  /** Empty State Title */
  emptyStateTitle?: string;
  /** Empty State SubTitle */
  emptyStateSubTitle?: string;
  /** Empty State Actions */
  emptyStateActions?: ReactNode[];
  wrapperClasses?: {
    /** Root container classes */
    root?: string;
    /** Search Bar Classes */
    searchBar?: string;
  };
  actions?: ReactNode[];
};

export const TableWrapper = <T,>({
  searchPlaceholder,
  paginationProps,
  hidePagination = false,
  hideSearch = false,
  onExport,
  actions,
  wrapperClasses,
  emptyStateSubTitle,
  emptyStateTitle,
  emptyStateActions,
  ...tableProps
}: Readonly<Props<T>>) => {
  const [searchTerm, setSearchTerm] = useState(tableProps?.searchTerm);

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (tableProps?.onSearchTermChange) {
      tableProps?.onSearchTermChange?.(e.target.value);
    } else {
      setSearchTerm(e.target.value);
    }
  };

  return (
    <div
      className={twMerge(
        "flex h-full min-h-96 flex-col space-y-6 rounded-lg bg-white p-5",
        wrapperClasses?.root,
      )}
    >
      {!!tableProps?.data?.length && (
        <>
          {(!hideSearch || !!onExport) && (
            <div
              className={twMerge(
                "flex items-center space-x-4",
                !!onExport && "justify-end",
              )}
            >
              {!hideSearch && (
                <InputText
                  className={twMerge("flex-1", wrapperClasses?.searchBar)}
                  leftIcon={
                    <MagnifyingGlassIcon className="size-5 text-action-tertiary-disabled" />
                  }
                  value={searchTerm}
                  placeholder={!searchTerm ? searchPlaceholder ?? "Search" : ""}
                  onChange={handleSearchChange}
                />
              )}
              {!!onExport && (
                <Button
                  onClick={onExport}
                  LeftIcon={<ArrowDownTrayIcon className="size-5" />}
                  variant="outlined"
                >
                  Export
                </Button>
              )}
              {!!actions?.length && (
                <div className="flex items-center space-x-3">
                  {actions?.map((action, i) => (
                    <Fragment key={i}>{action}</Fragment>
                  ))}
                </div>
              )}
            </div>
          )}
          <Table
            {...tableProps}
            classes={{
              root: "flex-1",
              ...tableProps.classes,
            }}
            searchTerm={tableProps?.searchTerm ?? searchTerm}
            onSearchTermChange={tableProps?.onSearchTermChange ?? setSearchTerm}
          />
          {!hidePagination && !!paginationProps && (
            <Pagination {...paginationProps} />
          )}
        </>
      )}
      {!tableProps?.data?.length && (
        <EmptyState
          title={emptyStateTitle ?? "No Data"}
          subTitle={emptyStateSubTitle}
          actions={emptyStateActions}
        />
      )}
    </div>
  );
};
