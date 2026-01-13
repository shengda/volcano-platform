import { exportToExcel } from "../../lib/utils";
import { LinkOrganization } from "../../organization";
import { Button, Table } from "../../ui";
import { AssetAvatar } from "../../ui/components/AssetAvatar";
import { DateDisplay } from "../../ui/components/DateDisplay";
import { Tooltip } from "../../ui/components/Tooltip";
import { UserAddressIdentifier } from "../../ui/components/UserAddressIdentifier";
import { truncate } from "../../utils";
import { formatAmount } from "../../utils/assets";
import { TransactionTableEntry } from "../types";
import { TransactionStatusBadge } from "./TransactionStatusBadge";
import { TransactionTypeBadge } from "./TransactionTypeBadge";
import { Arrays } from "@fountain/common/src/Arrays";
import { boolFilter } from "@fountain/common/src/Undefined";
import { requireNotNullish } from "@fountain/common/src/Undefined";
import { TOKEN_INFO_BY_CHAIN_ADDRESS } from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainAddress } from "@fountain/protocol-sdk/src/types/ChainAddress";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import {
  ArrowUpRightIcon,
  ChevronDoubleRightIcon,
  PencilIcon,
  PlusIcon,
  XMarkIcon,
} from "@heroicons/react/16/solid";
import { ColumnDef } from "@tanstack/react-table";
import React, { useCallback, useMemo } from "react";
import { formatUnits } from "viem";

type TransactionWithDuplicateNonce = TransactionTableEntry & {
  highlightDuplicatedNonce?: boolean;
};

export const TransactionsTable = React.forwardRef(
  (
    {
      transactions,
      showSafe,
      isHistoryView,
      filteringOnSafe,
    }: Readonly<{
      transactions: TransactionWithDuplicateNonce[];
      showSafe?: boolean;
      isHistoryView: boolean;
      filteringOnSafe?: boolean;
    }>,
    ref,
  ) => {
    // dont show the red highlighting when in history view, only for upcomign transactions
    const duplicatedNonces = isHistoryView
      ? []
      : transactions
          .map((tx) => {
            if ("nonce" in tx) {
              return tx.nonce;
            }
            return undefined;
          })
          .filter(boolFilter)
          .filter((nonce, index, self) => self.indexOf(nonce) !== index);

    const soonestDuplicatedNonce = duplicatedNonces.length
      ? Math.min(...duplicatedNonces)
      : undefined;

    const transactionsWithDuplicateNonces =
      soonestDuplicatedNonce === undefined
        ? transactions
        : transactions.map((tx) => ({
            ...tx,
            highlightDuplicatedNonce:
              // only highlight if filtering on safe (if not filtering on safe, then dont want to show two competing txs)
              "nonce" in tx &&
              filteringOnSafe &&
              tx.nonce === soonestDuplicatedNonce,
          }));

    const columns = useMemo(() => getColumns(showSafe), [showSafe]);

    const handleExport = useCallback(() => {
      const data = transactions.map((transaction) => {
        const values = {
          Safe: transaction.safe.name,
          "Safe Address": transaction.safe.safeAddress,
          "Transaction Type": transaction.__typename,
          Initiator: `${transaction.createdBy.firstName} ${transaction.createdBy.lastName}`,
          "Date Created": transaction.createdAt,
          Status: transaction.status,
          Action: getActionToExport(transaction),
        };

        const isDelegateTransaction =
          transaction.__typename === "DelegateTransfer" ||
          transaction.__typename === "DelegateSwap" ||
          transaction.__typename === "DelegateSmartContractTransaction" ||
          transaction.__typename === "DelegateBatchTransaction";

        if (isDelegateTransaction) {
          values["Delegate Tx Hash"] = transaction.delegateTxHash;
        } else {
          if (
            transaction.__typename !== "AutomationExecution" &&
            !transaction.executionDetails
          ) {
            values["Nonce"] = transaction.nonce;
          }
        }

        if (transaction.executionDetails) {
          values["Executed At"] = transaction.executionDetails.executedAt;
          values["Transaction Hash"] =
            transaction.executionDetails.transactionHash;
        }

        return values;
      });

      exportToExcel(data, `transactions-${new Date().toISOString()}`);
    }, [transactions]);

    React.useImperativeHandle(ref, () => ({
      exportTrigger: handleExport,
    }));

    const rowCellFn = (rowEntry: TransactionWithDuplicateNonce) => {
      return rowEntry.highlightDuplicatedNonce ? "border-red-200" : "";
    };

    return (
      <div>
        <Table
          columns={columns}
          data={transactionsWithDuplicateNonces}
          classes={{ rowCellFn }}
          defaultSorting={[{ id: "createdAt", desc: false }]}
        />
      </div>
    );
  },
);

//
// #region Columns
//

const nonceColumn: ColumnDef<TransactionWithDuplicateNonce> = {
  accessorKey: "nonce",
  header: () => "#",
  cell: ({ row }) => (
    <span className="text-sm text-body">
      {"nonce" in row.original ? row.original.nonce : "-"}
    </span>
  ),
};

const safeColumn: ColumnDef<TransactionWithDuplicateNonce> = {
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
};

const getColumns = (
  showSafe?: boolean,
): ColumnDef<TransactionWithDuplicateNonce>[] => {
  if (showSafe) {
    return [safeColumn, ...columns];
  }

  return [nonceColumn, ...columns];
};

const columns: ColumnDef<TransactionWithDuplicateNonce>[] = [
  {
    accessorKey: "createdBy.firstName",
    header: () => "Initiator",
    cell: ({ row }) => {
      let creatorWallet;
      if (row.original.__typename === "AutomationExecution") {
        creatorWallet = row.original.createdBy.address;
      } else {
        creatorWallet = [
          ...row.original.confirmationDetails.confirmations,
        ].sort((a, b) => {
          return a.createdAt.localeCompare(b.createdAt);
        })[0]?.wallet.address;
      }

      return (
        <UserAddressIdentifier
          address={creatorWallet ?? ""}
          name={`${row.original.createdBy.firstName} ${row.original.createdBy.lastName}`}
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
      <TransactionTypeBadge
        txTypename={row.original.__typename}
        automationType={
          row.original.__typename === "StartAutomationTransaction"
            ? row.original.type
            : undefined
        }
      />
    ),
  },
  {
    accessorKey: "__typename",
    header: () => "Action",
    cell: ({ row }) => {
      switch (row.original.__typename) {
        case "DelegateTransfer":
        case "OwnerTransfer": {
          const chainId = ChainId.ofIntOrThrow(
            BigInt(row.original.safe.chainId),
          );
          const tokenAddress = Address.ofStringOrThrow(
            row.original.transfer.tokenAddress,
          );
          const asset = TOKEN_INFO_BY_CHAIN_ADDRESS.get(
            ChainAddress.of(chainId, tokenAddress),
          );

          const amount = formatUnits(
            row.original.transfer.amount,
            asset?.decimals ?? 18,
          );
          return (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2xs">
                <ArrowUpRightIcon className="size-4 fill-icon-primary" />
                <p className="text-xs font-semibold text-body">Send</p>
              </div>
              {asset && ( // Hide symbol if asset is undefined (this should only happen if there is a bug)
                <Tooltip title={`Send ${amount} ${asset.symbol}`}>
                  <div className="flex items-center gap-2xs">
                    <AssetAvatar
                      size="sm"
                      chainId={chainId}
                      tokenAddress={tokenAddress}
                    />
                    <p className="text-sm font-medium text-body">
                      {formatAmount(amount, { significantDigits: 3 })}{" "}
                      {asset.symbol}
                    </p>
                  </div>
                </Tooltip>
              )}
            </div>
          );
        }
        case "OwnerSwap":
        case "DelegateSwap": {
          const chainId = ChainId.ofIntOrThrow(
            BigInt(row.original.safe.chainId),
          );

          const sellTokenAddress = Address.ofStringOrThrow(
            row.original.swap.sellToken,
          );
          const sellToken = TOKEN_INFO_BY_CHAIN_ADDRESS.get(
            ChainAddress.of(chainId, sellTokenAddress),
          );

          const sellAmount = sellToken
            ? formatUnits(row.original.swap.sellAmount, sellToken.decimals)
            : undefined;

          const buyTokenAddress = Address.ofStringOrThrow(
            row.original.swap.buyToken,
          );
          const buyToken = TOKEN_INFO_BY_CHAIN_ADDRESS.get(
            ChainAddress.of(chainId, buyTokenAddress),
          );

          const buyAmount =
            row.original.swap.buyAmount && buyToken
              ? formatUnits(row.original.swap.buyAmount, buyToken.decimals)
              : undefined;

          return (
            <Tooltip
              title={`Swap ${sellAmount} ${sellToken?.symbol ?? ""} for ${
                buyAmount ? `${buyAmount} ` : ""
              }${buyToken?.symbol ?? ""}`}
            >
              <div className="flex flex-col gap-2xs">
                <div className="flex items-center gap-2xs">
                  <AssetAvatar
                    size="sm"
                    chainId={chainId}
                    tokenAddress={sellTokenAddress}
                  />
                  <p className="text-sm font-medium text-body">
                    {sellAmount
                      ? formatAmount(sellAmount, { significantDigits: 3 })
                      : ""}{" "}
                    {sellToken?.symbol ?? ""}
                  </p>
                </div>
                <div className="flex items-center gap-2xs">
                  <AssetAvatar
                    size="sm"
                    chainId={chainId}
                    tokenAddress={buyTokenAddress}
                  />
                  {!!buyAmount && (
                    <p className="text-sm font-medium text-body">
                      {formatAmount(buyAmount, { significantDigits: 3 })}{" "}
                      {buyToken?.symbol ?? ""}
                    </p>
                  )}
                </div>
              </div>
            </Tooltip>
          );
        }
        case "RejectTransaction":
          return (
            <div className="flex items-center gap-2xs">
              <XMarkIcon className="size-4 fill-icon-primary" />
              <p className="text-xs font-semibold text-body">
                Reject Transaction
              </p>
            </div>
          );
        case "SafeOwnershipUpdateTransaction": {
          const tx = row.original;
          const getAmountOfEdits = () => {
            let amountOfEdits = 0;
            if (tx.newThreshold !== tx.safe.approvalThreshold) amountOfEdits++;
            if (tx.ownersToAdd && tx.ownersToAdd.length > 0)
              amountOfEdits += tx.ownersToAdd.length;
            if (tx.ownersToRemove && tx.ownersToRemove.length > 0)
              amountOfEdits += tx.ownersToRemove.length;

            return amountOfEdits;
          };
          return (
            <div className="flex items-center gap-2xs">
              <PencilIcon className="size-4 fill-icon-primary" />
              <p className="text-xs font-semibold text-body">Edit</p>
              <p className="text-xs text-muted">{getAmountOfEdits()} changes</p>
            </div>
          );
        }
        case "UpdatePolicyTransaction": {
          const isCreate = Boolean(
            row.original.policyChanges.find((change) => {
              return change.__typename === "InitializeEditor";
            }),
          );
          if (isCreate) {
            return (
              <div className="flex items-center gap-2xs">
                <PlusIcon className="size-4 fill-icon-primary" />
                <p className="text-xs font-semibold text-body">Create</p>
              </div>
            );
          }
          const amountOfEdits = Arrays.getUniqueValues(
            row.original.policyChanges.map((change) => change.__typename),
          ).length;
          return (
            <div className="flex items-center gap-2xs">
              <PencilIcon className="size-4 fill-icon-primary" />
              <p className="text-xs font-semibold text-body">Edit</p>
              <p className="text-xs text-muted">{amountOfEdits} changes</p>
            </div>
          );
        }
        default:
          return null;
      }
    },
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
    cell: ({ row }) => <TransactionStatusBadge transaction={row.original} />,
  },
  {
    accessorKey: "to",
    header: () => "To",
    cell: ({ row }) => {
      if (row.original.__typename === "AutomationExecution") {
        return (
          <LinkOrganization
            to={`/automations/execution/${row.original.safeTxHash}}/safe/${row.original.safe.safeAddress}`}
          >
            <Button
              RightIcon={
                <ChevronDoubleRightIcon className="size-4 fill-icon-primary" />
              }
              variant="outlined"
            />
          </LinkOrganization>
        );
      }
      return (
        <LinkOrganization
          to={`/transaction/${row.original.transactionId}`}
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

//
// #endregion Columns
// #region Export Values
//

const getActionToExport = (transaction: TransactionTableEntry) => {
  switch (transaction.__typename) {
    case "DelegateTransfer":
    case "OwnerTransfer": {
      const chainId = ChainId.ofIntOrThrow(BigInt(transaction.safe.chainId));
      const tokenAddress = Address.ofStringOrThrow(
        transaction.transfer.tokenAddress,
      );
      const asset = TOKEN_INFO_BY_CHAIN_ADDRESS.get(
        ChainAddress.of(chainId, tokenAddress),
      );

      const amount = formatUnits(
        transaction.transfer.amount,
        asset?.decimals ?? 18,
      );
      return `Send ${amount} ${asset?.symbol}`;
    }
    case "OwnerSwap":
    case "DelegateSwap": {
      const chainId = ChainId.ofIntOrThrow(BigInt(transaction.safe.chainId));

      const sellTokenAddress = Address.ofStringOrThrow(
        transaction.swap.sellToken,
      );
      const sellToken = requireNotNullish(
        TOKEN_INFO_BY_CHAIN_ADDRESS.get(
          ChainAddress.of(chainId, sellTokenAddress),
        ),
      );
      const sellAmount = formatUnits(
        transaction.swap.sellAmount,
        sellToken.decimals,
      );

      const buyTokenAddress = Address.ofStringOrThrow(
        transaction.swap.buyToken,
      );
      const buyToken = requireNotNullish(
        TOKEN_INFO_BY_CHAIN_ADDRESS.get(
          ChainAddress.of(chainId, buyTokenAddress),
        ),
      );
      const buyAmount = transaction.swap.buyAmount
        ? formatUnits(transaction.swap.buyAmount, buyToken.decimals)
        : undefined;
      return `Swap ${sellAmount} ${sellToken.symbol} for ${
        buyAmount ? `${buyAmount} ` : ""
      }${buyToken.symbol}`;
    }
    case "RejectTransaction":
      return "Reject Transaction";
    case "SafeOwnershipUpdateTransaction": {
      const tx = transaction;
      const getAmountOfEdits = () => {
        let amountOfEdits = 0;
        if (tx.newThreshold !== tx.safe.approvalThreshold) amountOfEdits++;
        if (tx.ownersToAdd && tx.ownersToAdd.length > 0)
          amountOfEdits += tx.ownersToAdd.length;
        if (tx.ownersToRemove && tx.ownersToRemove.length > 0)
          amountOfEdits += tx.ownersToRemove.length;

        return amountOfEdits;
      };
      return `Edit ${getAmountOfEdits()} changes`;
    }
    case "UpdatePolicyTransaction": {
      const isCreate = Boolean(
        transaction.policyChanges.find((change) => {
          return change.__typename === "InitializeEditor";
        }),
      );
      if (isCreate) {
        return "Create Policy";
      }
      const amountOfEdits = Arrays.getUniqueValues(
        transaction.policyChanges.map((change) => change.__typename),
      ).length;
      return `Edit ${amountOfEdits} changes`;
    }
    default:
      return "";
  }
};
