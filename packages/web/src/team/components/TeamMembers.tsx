import {
  PendingInvitationsQueryQuery,
  Role,
} from "../../gql/generated/graphql.ts";
import { LinkOrganization, useOrganization } from "../../organization/index.ts";
import { UserInfo } from "../../ui/components/UserInfo.tsx";
import { Button, TableWrapper } from "../../ui/index.ts";
import { titleCase } from "../../utils/strings.ts";
import { UserStatusBadge, UserStatusBadgeType } from "./UserStatusBadge.tsx";
import { ChevronDoubleRightIcon } from "@heroicons/react/16/solid";
import { PlusIcon } from "@heroicons/react/24/outline";
import { ColumnDef } from "@tanstack/react-table";
import { useMemo } from "react";

type ColumnMember = Readonly<{
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
  status: UserStatusBadgeType;
  id: string;
}>;
const COLUMNS: ColumnDef<ColumnMember>[] = [
  {
    accessorFn: (row) => `${row.firstName} ${row.lastName} ${row.email}`,
    id: "member",
    header: () => "Member",
    cell: ({ row }) => (
      <UserInfo
        avatarSize="md"
        name={`${row?.original.firstName} ${row?.original.lastName}`}
        metaInfo={
          <span className="text-xs font-medium text-muted">
            {row.original.email}
          </span>
        }
      />
    ),
    enableSorting: false,
  },
  {
    accessorKey: "groups",
    header: () => "User Groups",
    cell: () => {
      return <span className="text-sm text-body">-</span>;
    },
    enableSorting: false,
  },
  {
    accessorKey: "role",
    header: () => "Role",
    cell: ({ row }) => (
      <span className="text-sm text-body">
        {titleCase(row.original.role.name)}
      </span>
    ),
    enableSorting: false,
  },
  {
    accessorKey: "status",
    header: () => "Status",
    cell: ({ row }) => {
      return <UserStatusBadge status={row.original.status} />;
    },
    enableSorting: false,
  },
  {
    accessorKey: "action",
    header: () => "",
    cell: ({ row }) => {
      const to =
        (row.original.status === "Pending" ? "/invitation" : "/user") +
        `/${row.original.id}`;

      return (
        <LinkOrganization to={to} className="flex justify-end">
          <Button variant="outlined" size="xs" className="border-action">
            <ChevronDoubleRightIcon className="size-4" />
          </Button>
        </LinkOrganization>
      );
    },
    enableSorting: false,
  },
];

export const TeamMembers = ({
  searchTerm,
  onSearchChange,
  pendingInvitations,
}: Readonly<{
  searchTerm?: string;
  onSearchChange: (val: string) => void;
  pendingInvitations?: PendingInvitationsQueryQuery["pendingInvitations"]["invitations"];
}>) => {
  const { members } = useOrganization();

  const data = useMemo((): ColumnMember[] => {
    if (!members) return [];

    const membersMapped = members.map((member) => ({
      id: member.user.id,
      firstName: member.user.firstName,
      lastName: member.user.lastName,
      email: member.user.email,
      role: member.role,
      status: member.status,
    }));

    const invitationsMapped = pendingInvitations?.map((invitation) => ({
      id: invitation.id,
      firstName: invitation.firstName,
      lastName: invitation.lastName,
      email: invitation.email,
      role: invitation.role,
      status: "Pending",
    }));

    return [...(invitationsMapped ?? []), ...membersMapped] as ColumnMember[];
  }, [members, pendingInvitations]);

  return (
    <TableWrapper
      hideSearch
      columns={COLUMNS}
      data={data}
      searchTerm={searchTerm}
      onSearchTermChange={onSearchChange}
      emptyStateTitle="No Team Members"
      emptyStateActions={[
        <Button size="sm" LeftIcon={<PlusIcon className="size-4" />}>
          Invite Member
        </Button>,
      ]}
    />
  );
};
