import { Skeleton } from "../components/ui/Skeleton";
import { Switch } from "../components/ui/Switch";
import { GelatoChecks } from "../gql/generated/graphql";
import { Accordion, Badge } from "../ui";
import { Card } from "../ui/components/Card";
import { CenteredSpinner } from "../ui/components/CenteredSpinner";
import { OpenInNewTabLink } from "../ui/components/OpenInNewTabLink";
import {
  AddressAndNameType,
  useGetAddressesAndNames,
} from "../utils/addresses";
import { AutomationExecutionView } from "./AutomationExecutionView";
import { AutomationViewTimelineItem } from "./AutomationViewTimelineItem";
import { useGetAutomationExecutedDetails } from "./utils/useGetAutomationExecutedDetails";
import {
  getAutomationCancelledLogs,
  getAutomationExecutedLogs,
  getAutomationPausedLogs,
  getAutomationPendingLogs,
  getAutomationUnpausedLogs,
} from "@fountain/protocol-sdk";
import { automationManagerABI } from "@fountain/protocol-sdk/src/automations";
import { getNetworkByChainId } from "@fountain/protocol-sdk/src/networks";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { PlusIcon } from "@heroicons/react/24/outline";
import { useQuery } from "@tanstack/react-query";
import React, { ReactNode, useMemo } from "react";
import { Block } from "viem";
import { useReadContract, useWalletClient } from "wagmi";

type Props = {
  advancedDetail: boolean;
  setAdvancedDetail: (advancedDetail: boolean) => void;
  gelatoChecks: GelatoChecks[] | undefined;
  automationManagerAddress: `0x${string}`;
  chainId: number;
  safeAddress: `0x${string}`;
  taskId: `0x${string}`;
  automationNonce: bigint;
  loading: boolean;
  createdBlock: Block | undefined;
};

//
const AUTOMATION_CSS_CLASSNAME =
  "flex items-center justify-between rounded-lg border border-primary p-4 py-3";

const ExecutionDetailsAccordion = ({
  label,
  cssClassName,
  txHash,
  addressesAndNames,
  safeAddress,
  chainId,
  loading,
}: {
  label: ReactNode;
  cssClassName: string | undefined;
  txHash: string;
  addressesAndNames: AddressAndNameType[] | undefined;
  loading?: boolean;
  safeAddress: string;
  chainId: ChainId | undefined;
}) => {
  const { details, loading: isDetailsLoading } =
    useGetAutomationExecutedDetails({
      txHash,
      safeAddress,
      chainId,
    });

  return (
    <div className={cssClassName}>
      <Accordion
        classes={{
          root: "p-0 space-y-2 w-full",
          iconClass: "h-5 w-5 cursor-pointer",
        }}
        label={label}
      >
        {isDetailsLoading || loading ? (
          <CenteredSpinner />
        ) : (
          <AutomationExecutionView
            addressesAndNames={addressesAndNames ?? []}
            chainId={chainId}
            details={details?.getAutomationExecutionDetails}
            txHash={txHash}
            loading={loading}
          />
        )}
      </Accordion>
    </div>
  );
};

const TimelineEvent = ({
  date,
  EventBadge,
  EventLink,
}: {
  date: Date;
  EventBadge: React.ReactElement;
  EventLink?: React.ReactElement;
}) => {
  return (
    <div className="flex items-center justify-between rounded-lg border border-primary p-4 py-3">
      <p className="text-sm font-semibold text-body">
        {date.toLocaleDateString(undefined, {
          dateStyle: "long",
        })}{" "}
        <span className="text-xs font-normal text-muted">
          {date.toLocaleTimeString(undefined, {
            timeStyle: "short",
          })}
        </span>
      </p>
      <div className="flex items-center gap-2">
        {EventBadge}
        {EventLink}
      </div>
    </div>
  );
};

export const AutomationViewTimeline: React.FC<Props> = ({
  advancedDetail,
  setAdvancedDetail,
  gelatoChecks,
  automationManagerAddress,
  loading,
  automationNonce,
  chainId,
  safeAddress,
  taskId,
  createdBlock,
}) => {
  // Hooks
  const { data: wallet } = useWalletClient();
  const { data: isApprover } = useReadContract(
    wallet
      ? {
          abi: automationManagerABI,
          functionName: "isApprover",
          args: [safeAddress, automationNonce, wallet.account.address],
          chainId,
          address: automationManagerAddress,
        }
      : undefined,
  );

  const { addressesAndNames, loading: isAddressesAndNamesLoading } =
    useGetAddressesAndNames();

  const { data: automationLogs } = useQuery({
    queryKey: [`automationLogs-${safeAddress}-${taskId}`],
    queryFn: async () =>
      (
        await Promise.all([
          getAutomationExecutedLogs({ chainId, safeAddress, taskId }),
          getAutomationCancelledLogs({
            chainId,
            safeAddress,
            taskIds: [taskId],
          }),
          getAutomationPendingLogs({ chainId, safeAddress, taskId }),
          getAutomationPausedLogs({ chainId, safeAddress, taskId }),
          getAutomationUnpausedLogs({ chainId, safeAddress, taskId }),
        ])
      )
        .flat()
        // just for sanity i guess
        .filter((l) => l.taskId.toLowerCase() === taskId.toLowerCase())
        .sort((a, b) => {
          // we need to make sure that AutomationCancelled is at the end where we have a tie in blockNumber
          const aBlockNumber = +a.blockNumber.toString();
          const bBlockNumber = +b.blockNumber.toString();
          if (aBlockNumber === bBlockNumber) {
            return b.eventName === "AutomationCancelled" ? 1 : -1;
          }
          // Otherwise, sort by blockNumber
          return bBlockNumber - aBlockNumber;
        }),
  });

  const automationsAndChecks = useMemo(() => {
    return [...(automationLogs ?? []), ...(gelatoChecks ?? [])].sort((a, b) => {
      return +b.blockTimestamp.toString() - +a.blockTimestamp.toString();
    });
  }, [automationLogs, gelatoChecks]);

  const createdDate = createdBlock
    ? new Date(+createdBlock.timestamp.toString() * 1000)
    : undefined;

  const castedChainId = ChainId.ofIntOrThrow(BigInt(chainId));
  const network = getNetworkByChainId(castedChainId);

  return (
    <Card className="w-full">
      <div className="mb-4 flex w-full items-center justify-between border-b border-divider pb-2">
        <p className="text-sm font-semibold">Timeline</p>
        <div className="flex items-center gap-2">
          <p className="text-sm">Advanced</p>
          <Switch
            checked={advancedDetail}
            onCheckedChange={setAdvancedDetail}
          />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        {!loading ? (
          automationsAndChecks.map((log) => {
            const getTimelineItem = (hideLink?: boolean) => {
              return (
                <AutomationViewTimelineItem
                  log={log}
                  key={log.taskId}
                  isApprover={isApprover}
                  network={network}
                  hideLink={hideLink}
                  approved={
                    log.eventName !== "AutomationPending" ||
                    automationsAndChecks.some(
                      (l) =>
                        l.eventName === "AutomationExecuted" &&
                        l.transactionIndex === log.transactionIndex,
                    )
                  }
                />
              );
            };

            if (log.eventName === "AutomationExecuted") {
              return (
                <ExecutionDetailsAccordion
                  label={getTimelineItem(true)}
                  cssClassName={AUTOMATION_CSS_CLASSNAME}
                  addressesAndNames={addressesAndNames}
                  loading={isAddressesAndNamesLoading}
                  chainId={ChainId.ofIntOrThrow(BigInt(chainId))}
                  safeAddress={safeAddress}
                  txHash={log.transactionHash}
                />
              );
            }
            return (
              <div className={AUTOMATION_CSS_CLASSNAME}>
                {getTimelineItem()}
              </div>
            );
          })
        ) : (
          <>
            <Skeleton className="h-[50px] w-full" />
            <Skeleton className="h-[50px] w-full" />
            <Skeleton className="h-[50px] w-full" />
          </>
        )}
        {loading ? (
          <Skeleton className="w-full" />
        ) : (
          !!createdDate && (
            <TimelineEvent
              date={createdDate}
              EventBadge={
                <Badge
                  theme="information"
                  RenderIcon={PlusIcon}
                  label="Created"
                />
              }
              EventLink={
                <OpenInNewTabLink
                  url={`https://app.gelato.network/functions/task/${taskId}:${chainId}?origin=watchlist`}
                />
              }
            />
          )
        )}
      </div>
    </Card>
  );
};
