import { cn } from "../../../lib/utils";
import {
  TransactionBuilderTask,
  TransactionBuilderTaskType,
} from "../tasks-editor/tasks.types";
import { ArrowPathIcon } from "@heroicons/react/16/solid";
import {
  BanknotesIcon,
  ShieldExclamationIcon,
} from "@heroicons/react/24/outline";
import { ArrowRightIcon, DocumentTextIcon } from "@heroicons/react/24/outline";
import React, { useMemo } from "react";

type Props = {
  tasks: TransactionBuilderTask[];
  className?: string;
};

export const TasksReviewCard: React.FC<Props> = ({ className, tasks }) => {
  const hasTransferTask = useMemo(
    () => tasks.some((t) => t.type === TransactionBuilderTaskType.Transfer),
    [tasks],
  );

  const hasSmartContractTask = useMemo(
    () =>
      tasks.some((t) => t.type === TransactionBuilderTaskType.SmartContract),
    [tasks],
  );
  const hasRemovePositionTask = useMemo(
    () =>
      tasks.some((t) => t.type === TransactionBuilderTaskType.RemovePosition),
    [tasks],
  );

  const hasCollateralManagerTask = useMemo(
    () =>
      tasks.some(
        (t) => t.type === TransactionBuilderTaskType.CollateralManager,
      ),
    [tasks],
  );

  const hasSwapTask = useMemo(
    () =>
      tasks.some((t) =>
        [
          TransactionBuilderTaskType.ZeroEx,
          TransactionBuilderTaskType.LiFiSwap,
        ].includes(t.type),
      ),
    [tasks],
  );

  const hasDepositTask = useMemo(
    () => tasks.some((t) => t.type === TransactionBuilderTaskType.Lending),
    [tasks],
  );

  if (tasks.length === 0) return null;

  return (
    <div
      className={cn(
        "flex w-full items-center justify-between gap-1 rounded-xl border border-primary px-4 py-3 text-sm text-body",
        className,
      )}
    >
      <p className="font-medium text-headings">Tasks</p>
      <div className="flex items-center justify-end gap-2">
        {hasTransferTask && (
          <div className="flex items-center gap-2 rounded-md bg-information px-2 py-1 text-information">
            <ArrowRightIcon className="h-5 w-5" />
            <p className="text-sm font-medium">Transfer</p>
          </div>
        )}
        {hasSmartContractTask && (
          <div className="flex items-center gap-2 rounded-md bg-information px-2 py-1 text-information">
            <DocumentTextIcon className="h-5 w-5" />
            <p className="text-sm font-medium">Smart Contract</p>
          </div>
        )}
        {hasSwapTask && (
          <div className="flex items-center gap-2 rounded-md bg-information px-2 py-1 text-information">
            <ArrowPathIcon className="h-5 w-5" />
            <p className="text-sm font-medium">Swap</p>
          </div>
        )}
        {hasRemovePositionTask && (
          <div className="flex items-center gap-2 rounded-md bg-information px-2 py-1 text-information">
            <ShieldExclamationIcon className="h-5 w-5" />
            <p className="text-sm font-medium">Remove Position</p>
          </div>
        )}
        {hasCollateralManagerTask && (
          <div className="flex items-center gap-2 rounded-md bg-information px-2 py-1 text-information">
            <ShieldExclamationIcon className="h-5 w-5" />
            <p className="text-sm font-medium">Collateral Manager</p>
          </div>
        )}
        {hasDepositTask && (
          <div className="flex items-center gap-2 rounded-md bg-information px-2 py-1 text-information">
            <BanknotesIcon className="h-5 w-5" />
            <p className="text-sm font-medium">Deposit/Withdraw</p>
          </div>
        )}
      </div>
    </div>
  );
};
