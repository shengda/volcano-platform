import { ContactType } from "../../gql/generated/graphql.ts";
import { UserInfo } from "../../ui/components/UserInfo.tsx";
import { Badge, Button } from "../../ui/index.ts";
import { Contact, ContactEntity, TableDataHookResponse } from "../types.ts";
import {
  ChevronDoubleRightIcon,
  UserIcon,
  UserGroupIcon,
} from "@heroicons/react/24/outline";
import React from "react";

export const useDeactivatedContactsTableData =
  (): TableDataHookResponse<Contact> => {
    return {
      columns: [
        {
          accessorKey: "name",
          header: () => "Name",
          cell: ({ row }) => (
            <UserInfo
              avatarSize="md"
              name={row?.original.name}
              metaInfo={
                <span className="text-xs font-medium text-muted">
                  {row?.original.email}
                </span>
              }
            />
          ),
          enableSorting: false,
        },
        {
          accessorKey: "contactType",
          header: () => "Type",
          cell: ({ row }) => {
            const isInternalContact =
              row?.original?.contactType === ContactType.Internal;
            return (
              <Badge
                RenderIcon={UserIcon}
                label={isInternalContact ? "Internal" : "External"}
              />
            );
          },
          enableSorting: false,
        },
        {
          accessorKey: "contactForm",
          header: () => "Form",
          cell: ({ row }) => {
            const isCompanyContact =
              row?.original?.contactEntity === ContactEntity.COMPANY;
            return (
              <Badge
                RenderIcon={isCompanyContact ? UserGroupIcon : UserIcon}
                label={isCompanyContact ? "Company" : "Individual"}
              />
            );
          },
          enableSorting: false,
        },
        {
          accessorKey: "description",
          header: () => "Description",
          cell: ({ row }) => (
            <span className="text-sm text-body">
              {row?.original?.description}
            </span>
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
