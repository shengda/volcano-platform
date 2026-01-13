import { SafeIntentStatus } from "../../gql/generated/graphql";
import { LinkOrganization } from "../../organization";
import { Button, Table } from "../../ui";
import { DateDisplay } from "../../ui/components/DateDisplay";
import { UserAddressIdentifier } from "../../ui/components/UserAddressIdentifier";
import { truncate } from "../../utils";
import { SafeIntentTableEntry } from "../types";
import { IntentActionStatusBadge } from "./IntentActionStatusBadge";
import { TransactionTypeBadge } from "./TransactionTypeBadge";
import { ChevronDoubleRightIcon } from "@heroicons/react/16/solid";
import { ColumnDef } from "@tanstack/react-table";

export const SafeIntentsTable = ({
  safeIntents,
}: Readonly<{
  safeIntents: SafeIntentTableEntry[];
}>) => {
  return (
    <Table
      columns={columns}
      data={safeIntents}
      defaultSorting={[{ id: "createdAt", desc: false }]}
    />
  );
};

const columns: ColumnDef<SafeIntentTableEntry>[] = [
  {
    accessorKey: "safe.name",
    header: () => "Safe Account",
    cell: ({ row }) => (
      <div>
        <p className="mb-2xs text-sm font-medium text-body">
          {row.original.safe.name}
        </p>
        <p className="text-medium text-sm text-body">
          {truncate(row.original.safe.safeAddress)}
        </p>
      </div>
    ),
  },
  {
    accessorKey: "createdBy.firstName",
    header: () => "Initiator",
    cell: ({ row }) => {
      const createdBy = row.original.createdBy;
      const creatorWallet = createdBy
        ? [...row.original.signatures].filter(
            (sig) => sig.userId === createdBy.id,
          )[0]?.walletAddress
        : undefined;

      return (
        <UserAddressIdentifier
          address={creatorWallet ?? ""}
          name={
            createdBy
              ? `${createdBy.firstName} ${createdBy.lastName}`
              : "Unknown"
          }
          variant="block"
          size="md"
        />
      );
    },
  },
  {
    accessorKey: "id",
    header: () => "Type",
    cell: ({ row }) => (
      <TransactionTypeBadge txTypename={row.original.__typename} />
    ),
  },
  {
    accessorKey: "createdAt",
    header: () => "Date Created",
    cell: ({ row }) => (
      <DateDisplay date={row.original.createdAt} variant="block" />
    ),
  },
  {
    accessorKey: "executionDetails.approvalStatus",
    header: () => "Status",
    cell: ({ row }) => {
      let status;
      if (row.original.actionStatus === "COMPLETE") {
        status = SafeIntentStatus.Complete;
      } else if (
        row.original.signatures.length >= row.original.signaturesRequired
      ) {
        status = SafeIntentStatus.Active;
      } else {
        status = SafeIntentStatus.Proposed;
      }
      return <IntentActionStatusBadge status={status} />;
    },
  },
  {
    accessorKey: "to",
    header: () => "To",
    cell: ({ row }) => {
      return (
        <LinkOrganization
          to={`/safeintent/${row.original.id}`}
          state={{ prevPage: "safe" }}
        >
          <Button
            RightIcon={
              <ChevronDoubleRightIcon className="size-4 fill-icon-primary" />
            }
            variant="outlined"
          />
        </LinkOrganization>
      );
    },
  },
];
