import { Button } from "../components/ui/Button";
import { Skeleton } from "../components/ui/Skeleton";
import { Spinner } from "../components/ui/Spinner";
import { GelatoCheckEventName, GelatoChecks } from "../gql/generated/graphql";
import { cn } from "../lib/utils";
import { Badge } from "../ui";
import { CopyButton } from "../ui/components/CopyButton";
import { OpenInNewTabLink } from "../ui/components/OpenInNewTabLink";
import { Tooltip } from "../ui/components/Tooltip";
import { automationManagerABI } from "@fountain/protocol-sdk/src/automations";
import { AutomationEventEnriched } from "@fountain/protocol-sdk/src/indexing/automations/types";
import { Network } from "@fountain/protocol-sdk/src/networks";
import {
  CheckIcon,
  ExclamationCircleIcon,
  PauseIcon,
  PlayIcon,
} from "@heroicons/react/24/outline";
import { useQueryClient } from "@tanstack/react-query";
import React, { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { decodeFunctionData } from "viem";
import { waitForTransactionReceipt } from "viem/actions";
import { useTransaction, useWalletClient, useWriteContract } from "wagmi";

const isGelatoCheck = (
  log: AutomationEventEnriched | GelatoChecks,
): log is GelatoChecks => {
  return (
    log.eventName === GelatoCheckEventName.TriggerCheck ||
    log.eventName === GelatoCheckEventName.FailedExecution
  );
};

const AutomationEventBadge = ({
  log,
  approved,
}: {
  log: AutomationEventEnriched | GelatoChecks;
  approved: boolean;
}) => {
  switch (log.eventName) {
    case "AutomationExecuted": {
      return <Badge theme="success" RenderIcon={CheckIcon} label="Executed" />;
    }
    case GelatoCheckEventName.TriggerCheck: {
      return (
        <Badge
          theme="information"
          RenderIcon={CheckIcon}
          label={log.canExec ? "Triggered" : "Did not trigger"}
        />
      );
    }
    case GelatoCheckEventName.FailedExecution: {
      return (
        <Badge
          theme="danger"
          RenderIcon={ExclamationCircleIcon}
          label="Failed to execute"
        />
      );
    }
    case "AutomationPaused":
      return <Badge theme="neutral" RenderIcon={PauseIcon} label="Paused" />;
    case "AutomationPending": {
      return (
        <Tooltip description="This transaction requires an approver to sign off for execution.">
          <Badge
            theme={approved ? "success" : "warning"}
            RenderIcon={approved ? CheckIcon : ExclamationCircleIcon}
            label={approved ? "Sign Off" : "Need Sign Off"}
          />
        </Tooltip>
      );
    }
    case "AutomationUnpaused":
      return <Badge theme="success" RenderIcon={PlayIcon} label="Resumed" />;
    case "AutomationCancelled":
      return <Badge theme="danger" RenderIcon={PauseIcon} label="Cancelled" />;
    default:
      return null;
  }
};

const SignOffApproveButton: React.FC<{
  automationPendingLog: AutomationEventEnriched & {
    eventName: "AutomationPending";
  }; // should be of type AutomationPendingEvent
  isApprover?: boolean;
  txData: {
    to: `0x${string}`;
    data: `0x${string}`;
    value: bigint;
    operation: number;
  };
}> = ({ automationPendingLog, isApprover, txData }) => {
  const { writeContractAsync } = useWriteContract();
  const [approving, setApproving] = useState(false);
  const { data: wallet } = useWalletClient();
  const client = useQueryClient();
  const handleApprove = useCallback(async () => {
    const toastId = toast.loading("Waiting for approval...");
    setApproving(true);
    try {
      if (
        !automationPendingLog.safe ||
        automationPendingLog.automationNonce === undefined ||
        automationPendingLog.transactionIndex === undefined
      )
        throw new Error("Missing required data in log!");
      if (!wallet) throw new Error("Wallet not connected");

      await wallet.switchChain({ id: automationPendingLog.chainId });
      const txHash = await writeContractAsync({
        account: wallet?.account,
        abi: automationManagerABI,
        functionName: "executePendingTx",
        args: [
          automationPendingLog.safe,
          automationPendingLog.automationNonce,
          txData,
          BigInt(automationPendingLog.transactionIndex),
        ],
        chainId: automationPendingLog.chainId,
        address: automationPendingLog.address,
      });
      toast.loading("Waiting for transaction to be confirmed...", {
        id: toastId,
      });
      const res = await waitForTransactionReceipt(wallet, { hash: txHash });
      if (res.status === "success") {
        await client.invalidateQueries({
          queryKey: [
            `automationLogs-${automationPendingLog.safe}-${automationPendingLog.taskId}`,
          ],
        });
        toast.success("Transaction approved!", {
          id: toastId,
        });
        return;
      }

      toast.error("Failed to approve transaction", {
        description: "Transaction reverted.",
        id: toastId,
      });
    } catch (e) {
      const error = e as Error;
      toast.error("Failed to approve transaction", {
        description: error.message?.split("\n")[0] ?? "Unknown error.",
        id: toastId,
      });
    } finally {
      setApproving(false);
    }
  }, [
    automationPendingLog.safe,
    automationPendingLog.automationNonce,
    automationPendingLog.transactionIndex,
    automationPendingLog.chainId,
    automationPendingLog.address,
    automationPendingLog.taskId,
    wallet,
    writeContractAsync,
    txData,
    client,
  ]);

  if (isApprover === undefined) return <Spinner className="h-4 w-4" />;

  return (
    <Button
      variant="outline"
      className="items-right group h-6 w-full min-w-6 max-w-max p-0 px-1"
      size="sm"
      onClick={handleApprove}
      loading={approving}
      disabled={
        !isApprover ||
        approving ||
        wallet?.chain.id !== automationPendingLog.chainId
      }
      icon={<CheckIcon className="h-4 w-4" />}
    >
      <p
        className={cn(
          "max-w-max overflow-hidden text-xs duration-100 group-hover:w-full",
          {
            "w-0": !approving,
          },
        )}
      >
        Approve
      </p>
    </Button>
  );
};

export const AutomationViewTimelineItem = ({
  approved,
  hideLink,
  isApprover,
  log,
  network,
}: {
  log: AutomationEventEnriched | GelatoChecks;
  network?: Network;
  hideLink?: boolean;
  isApprover?: boolean;
  approved: boolean;
}) => {
  const { data: transactionData } = useTransaction({
    chainId: isGelatoCheck(log) ? undefined : log.chainId,
    hash: isGelatoCheck(log) ? undefined : log.transactionHash,
  });
  const createdDate = new Date(+log.blockTimestamp.toString() * 1000);

  const executeAutomationData = useMemo(() => {
    if (!transactionData) return undefined;
    try {
      // TODO: THIS DOESNT ACTUALLY WORK
      // NEED TO USE GELATO CONTRACT ABI TO DECODE THIS
      // BECAUSE EXECUTIONS ARE MADE THROUGH GELATO
      const decoded = decodeFunctionData({
        abi: automationManagerABI,
        data: transactionData.input,
      });
      if (decoded.functionName === "executeAutomation") {
        return decoded.args[2];
      }
      return undefined;
    } catch (e) {
      return undefined;
    }
  }, [transactionData]);

  const cta = useMemo(() => {
    switch (log.eventName) {
      case "AutomationPending":
        return approved ? null : executeAutomationData ? (
          <SignOffApproveButton
            txData={executeAutomationData}
            automationPendingLog={log}
            isApprover={isApprover}
          />
        ) : (
          <Spinner className="h-4 w-4" />
        );
      case "AutomationExecuted":
        return (
          <OpenInNewTabLink
            url={`/automations/execution/${log.transactionHash}/safe/${log.safe}`}
            isInternal
          />
        );
      case GelatoCheckEventName.TriggerCheck:
      case GelatoCheckEventName.FailedExecution:
        return <></>;
      default:
        return network ? (
          <OpenInNewTabLink
            url={`${network.explorerUrl}/tx/${log.transactionHash}`}
          />
        ) : (
          <CopyButton content={log.transactionHash} />
        );
    }
  }, [approved, executeAutomationData, isApprover, log, network]);

  return (
    <div className="flex w-full items-center justify-between">
      {createdDate ? (
        <p className="text-sm font-semibold text-body">
          {createdDate.toLocaleDateString(undefined, {
            dateStyle: "long",
          })}{" "}
          <span className="text-xs font-normal text-muted">
            {createdDate.toLocaleTimeString(undefined, {
              timeStyle: "short",
            })}
          </span>
        </p>
      ) : (
        <Skeleton className="h-5 w-36" />
      )}
      <div className="flex items-center gap-2">
        <AutomationEventBadge log={log} approved={approved} />
        {!hideLink && cta}
      </div>
    </div>
  );
};
