import { formatDateV2 } from "../../utils";
import { Avatar } from "./Avatar.tsx";
import { Badge } from "./Badge.tsx";
import { TableWrapper } from "./TableWrapper.tsx";
import { PlayIcon } from "@heroicons/react/24/outline";
import { Story } from "@ladle/react";
import { ColumnDef } from "@tanstack/react-table";
import { useState } from "react";

type Automation = {
  automationName: string;
  safeAccount: string;
  tasks: number;
  triggers: number;
  date: string;
  initiator: string;
  status: string;
};

const data: Automation[] = [
  {
    automationName: "Automation1",
    safeAccount: "Safe Account 1",
    tasks: 5,
    triggers: 3,
    date: "Jan 1, 2024",
    initiator: "Random1",
    status: "Active",
  },
  {
    automationName: "Automation2",
    safeAccount: "Safe Account 2",
    tasks: 6,
    triggers: 9,
    date: "Jan 1, 2024",
    initiator: "Random2",
    status: "Active",
  },
  {
    automationName: "Automation3",
    safeAccount: "Safe Account 3",
    tasks: 6,
    triggers: 9,
    date: "Jan 1, 2024",
    initiator: "Random2",
    status: "Active",
  },
  {
    automationName: "Automation4",
    safeAccount: "Safe Account 4",
    tasks: 6,
    triggers: 9,
    date: "Jan 1, 2024",
    initiator: "Random2",
    status: "Active",
  },
  {
    automationName: "Automation5",
    safeAccount: "Safe Account 5",
    tasks: 6,
    triggers: 9,
    date: "Jan 1, 2024",
    initiator: "Random2",
    status: "Active",
  },
];

const columns: ColumnDef<Automation>[] = [
  {
    accessorKey: "automationName",
    header: () => "Automation Name",
    cell: ({ row }) => (
      <span className="text-sm text-body">{row?.original?.automationName}</span>
    ),
  },
  {
    accessorKey: "safeAccount",
    header: () => "Safe Account",
    cell: ({ row }) => (
      <div className="flex flex-col space-y-1">
        <span className="text-sm text-body">{row?.original?.safeAccount}</span>
        <span className="text-xs font-medium text-muted">0x477 ... 345</span>
      </div>
    ),
  },
  {
    accessorKey: "initiator",
    header: () => "Initiator",
    cell: ({ row }) => (
      <div className="flex items-center space-x-2">
        <Avatar
          src="https://www.gravatar.com/avatar/205e460b479e2e5b48aec07710c08d50"
          size="md"
        />
        <div className="flex flex-col space-y-1">
          <span className="text-sm text-body">{row?.original?.initiator}</span>
          <span className="text-xs font-medium text-muted">0x477 ... 345</span>
        </div>
      </div>
    ),
  },
  {
    accessorKey: "tasks",
    header: () => "Tasks",
    cell: ({ row }) => (
      <span className="text-center text-sm text-body">
        {row?.original?.tasks}
      </span>
    ),
  },
  {
    accessorKey: "triggers",
    header: () => "Triggers",
    cell: ({ row }) => (
      <span className="text-center text-sm">{row?.original?.triggers}</span>
    ),
  },
  {
    accessorKey: "date",
    header: () => "Date",
    cell: () => (
      <div className="flex flex-col space-y-1">
        <span className="text-sm text-body">
          {formatDateV2(new Date(), "h:mm aa")}
        </span>
        <span className="text-xs font-medium text-muted">
          {formatDateV2(new Date())}
        </span>
      </div>
    ),
  },
  {
    accessorKey: "status",
    header: () => "Status",
    cell: ({ row }) => (
      <Badge
        RenderIcon={PlayIcon}
        theme="success"
        label={row?.original?.status}
      />
    ),
  },
];

export const TableWrapperStory: Story = () => {
  const [search, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);

  return (
    <TableWrapper
      paginationProps={{
        pages: 20,
        currentPage: page,
        onPageChange: setPage,
      }}
      searchTerm={search}
      onSearchTermChange={setSearchTerm}
      searchPlaceholder="Search by Name, Wallet or Address..."
      columns={columns}
      data={data}
    />
  );
};
