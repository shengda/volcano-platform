import { LinkOrganization, useNavigateOrg } from "../../organization";
import { Badge, Button, Table } from "../../ui";
import { CopyButton } from "../../ui/components/CopyButton.tsx";
import { truncate } from "../../utils";
import usePersistentState from "../../utils/hooks/usePersistentState.tsx";
import { SafeBalanceSummary } from "../components/SafeBalanceSummary";
import { SafeOwnersAvatarGroup } from "../components/SafeOwnersAvatarGroup";
import { OrganizationSafeWithDelegates } from "../hooks/useOrganizationSafesWithDelegates.ts";
import { sortSafes } from "../utils";
import { useAuth0 } from "@auth0/auth0-react";
import { getNetworkByChainId } from "@fountain/protocol-sdk/src/networks/networks.ts";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId.ts";
import {
  ChevronDoubleRightIcon,
  ShieldCheckIcon,
} from "@heroicons/react/16/solid";
import { StarIcon } from "@heroicons/react/24/outline";
import { ColumnDef } from "@tanstack/react-table";
import { useCallback, useMemo } from "react";
import { twMerge } from "tailwind-merge";

const getSafeColumns = (
  onStarred: (safeId: string) => void,
  safesLength: number,
  starredSafesIds: string[],
  showRole?: boolean,
): ColumnDef<OrganizationSafeWithDelegates & { role?: UserSafeRole }>[] => {
  const columns: ColumnDef<
    OrganizationSafeWithDelegates & { role?: UserSafeRole }
  >[] = [
    {
      header: "Safe Account",
      accessorFn: (safe) => safe.name,
      cell: ({ row }) => {
        const isStarred = starredSafesIds.includes(row?.original.safeId);
        return (
          <div className="flex items-center gap-sm">
            {safesLength > 10 && (
              <StarIcon
                onClick={() => onStarred(row?.original.safeId)}
                className={twMerge(
                  "h-5 w-5 text-icon-information",
                  isStarred && "!fill-icon-information",
                )}
              />
            )}
            <div>
              <p className="text-sm font-medium text-body">
                {row.original.name}
              </p>
              <div className="flex items-center gap-1">
                <p className="text-xs text-muted">
                  {truncate(row.original.safeAddress)}
                </p>
                <CopyButton
                  className="h-3.5 w-3.5"
                  content={row.original.safeAddress}
                />
              </div>
            </div>
          </div>
        );
      },
    },
    {
      header: "Owners",
      accessorFn: (safe) => safe.ownerAddresses,
      cell: ({ row }) => <SafeOwnersAvatarGroup safeId={row.original.safeId} />,
    },
    {
      header: "Network",
      accessorFn: (safe) => safe.chainId,
      cell: ({ row }) => {
        const networkInfo = getNetworkByChainId(
          ChainId.ofIntOrThrow(BigInt(row.original.chainId)),
        );

        return (
          <div className="flex items-center gap-3">
            <img
              src={networkInfo?.logoUrl}
              alt={networkInfo?.name}
              className="size-5"
            />
            <p className="text-xs text-body">{networkInfo?.name}</p>
          </div>
        );
      },
    },
    {
      header: "Balance",
      accessorFn: (safe) => safe.chainId,
      cell: ({ row }) => {
        return <SafeBalanceSummary safeId={row.original.safeId} />;
      },
    },
    {
      header: "Status",
      accessorFn: (safe) => safe.chainId,
      cell: () => <Badge theme="success" size="sm" label="Active" />,
    },
    {
      header: "",
      accessorFn: (safe) => safe.chainId,
      id: "actions",
      cell: ({ row }) => (
        <div className="flex items-center gap-xs">
          <LinkOrganization
            onClick={(e) => {
              e.stopPropagation();
            }}
            to={`/account/${row.original.safeId}?tab=3`}
          >
            <Button
              variant="outlined"
              size="sm"
              LeftIcon={<ShieldCheckIcon className="size-4" />}
            >
              Policy Rules
            </Button>
          </LinkOrganization>
          <LinkOrganization to={`/account/${row.original.safeId}`}>
            <Button
              variant="outlined"
              size="icon"
              LeftIcon={<ChevronDoubleRightIcon className="size-4" />}
            />
          </LinkOrganization>
        </div>
      ),
      enableSorting: false,
    },
  ];

  // TODO: have a nicer filter for this. So everywhere is implemented, is possible to decide which columns to show
  if (showRole) {
    columns.splice(4, 0, {
      header: "Role",
      accessorFn: (safe) => safe.name,
      cell: ({ row }) => (
        <p className="text-sm text-body">{row.original.role}</p>
      ),
    });
  }

  return columns;
};

export type UserSafeRole = "Owner" | "Delegate";
export const SafesTable = ({
  safes,
  showRole,
}: Readonly<{
  safes: (OrganizationSafeWithDelegates & { role?: UserSafeRole })[];
  showRole?: boolean;
}>) => {
  const { user } = useAuth0();
  const [starredSafeIds, setStarredSafeIds] = usePersistentState<string[]>(
    [],
    `starredSafeIds${user?.email}`,
  );

  const onStarredSafe = useCallback(
    async (safeId: string) => {
      let newSafeIds: string[] = [];
      if (starredSafeIds.includes(safeId)) {
        newSafeIds = starredSafeIds?.filter((id) => id !== safeId);
      } else {
        newSafeIds = [...starredSafeIds, safeId];
      }
      await setStarredSafeIds(newSafeIds);
    },
    [setStarredSafeIds, starredSafeIds],
  );

  const safeColumns = useMemo(
    () =>
      getSafeColumns(
        onStarredSafe,
        safes?.length ?? 0,
        starredSafeIds,
        showRole,
      ),
    [onStarredSafe, safes?.length, showRole, starredSafeIds],
  );
  const navigate = useNavigateOrg();

  const filteredSafes = useMemo(
    () => sortSafes(safes, starredSafeIds),
    [safes, starredSafeIds],
  );

  return (
    <Table
      columns={safeColumns}
      data={filteredSafes}
      onClickRow={(safe) => navigate(`/account/${safe.safeId}`)}
    />
  );
};
