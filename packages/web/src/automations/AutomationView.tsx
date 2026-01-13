import { Button } from "../components/ui/Button";
import { Skeleton } from "../components/ui/Skeleton";
import { Table, TableBody } from "../components/ui/Table";
import { AutomationTxType } from "../gql/generated/graphql";
import { useDecodeSafeExecTransaction } from "../hooks/useDecodeSafeExecTransaction";
import { useAutomation } from "../hooks/web3/useAutomation";
import { useGelatoChecks } from "../hooks/web3/useGelatoChecks";
import { useSafeOwners } from "../hooks/web3/useSafeOwners";
import { NavigateOrganization, LinkOrganization } from "../organization";
import { StartAutomationTransactionDetails } from "../transactions/components/transaction-details/StartAutomationTransactionDetails";
import { useAutomationTransactionFromTaskId } from "../transactions/hooks/useAutomationTransactionFromTaskId";
import { Card } from "../ui";
import { CenteredSpinner } from "../ui/components/CenteredSpinner";
import { CopyButton } from "../ui/components/CopyButton";
import { PageWrapper } from "../ui/components/PageWrapper";
import { Tooltip } from "../ui/components/Tooltip";
import { truncate } from "../utils";
import { WalletConnectionAlert } from "../wallet/components/WalletConnectionAlert";
import { AutomationRow } from "./AutomationRow";
import { AutomationViewTimeline } from "./AutomationViewTimeline";
import { CancelAutomationView } from "./CancelAutomation";
import { getAutomationLogKey } from "./utils/automation";
import { automationManagerABI } from "@fountain/protocol-sdk/src/automations";
import { getAutomationCreatedLogs } from "@fountain/protocol-sdk/src/indexing";
import { getNetworkByChainId } from "@fountain/protocol-sdk/src/networks";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import {
  ArrowTopRightOnSquareIcon,
  PauseIcon,
  PlayIcon,
} from "@heroicons/react/24/outline";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useCallback, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { isAddress, isHex } from "viem";
import { waitForTransactionReceipt } from "viem/actions";
import {
  useAccount,
  useBlock,
  useTransaction,
  useWalletClient,
  useWriteContract,
} from "wagmi";

const AutomationViewPage: React.FC<{
  safeAddress: `0x${string}`;
  taskId: `0x${string}`;
  chainId: number;
}> = ({ taskId, chainId, safeAddress }) => {
  const client = useQueryClient();
  const { data: wallet } = useWalletClient();
  const { data: owners } = useSafeOwners(safeAddress, chainId);
  const { chainId: connectedChainId, isConnected } = useAccount();
  const [advancedDetail, setAdvancedDetail] = useState(false);

  const { writeContractAsync } = useWriteContract();
  const [isTogglingAutomation, setIsTogglingAutomation] = useState(false);

  const { data: automationTxIdData, loading: isAutomationIdLoading } =
    useAutomationTransactionFromTaskId({
      taskId,
      type: AutomationTxType.Start,
    });

  const isOwner = useMemo(() => {
    if (!owners || !wallet) return false;
    return owners.includes(wallet.account.address);
  }, [owners, wallet]);

  // find the initial creation log
  const { data: automationCreatedLog, isLoading: isLoadingLogs } = useQuery({
    queryKey: getAutomationLogKey("created", safeAddress, taskId),
    queryFn: async () => {
      const _chainId = ChainId.ofIntOrThrow(BigInt(chainId));
      return (
        await getAutomationCreatedLogs({
          chainId: Number(_chainId),
          safeAddress,
          taskId,
        })
      ).find((log) => log.taskId.toLowerCase() === taskId.toLowerCase());
    },
  });

  const { gelatoChecks, loading: isGelatoChecksLoading } = useGelatoChecks(
    // only call this if we want advanced detail
    advancedDetail
      ? {
          chainId,
          taskId,
        }
      : undefined,
  );

  const automationCreatedLogWithTypename = !automationCreatedLog
    ? undefined
    : {
        ...automationCreatedLog,
        __typename: "AutomationEvent" as const,
      };

  // get the Automation struct which contains status
  const {
    data,
    refetch: refetchAutomation,
    loading: isAutomationLoading,
  } = useAutomation({
    automationManagerAddress: automationCreatedLog?.address,
    safeAddress,
    automationNonce: automationCreatedLog?.automationNonce,
    chainId,
  });
  const automation = data?.automation;

  //enum Bool {Undefined,True,False}
  const automationIsActive = automation
    ? Number(automation?.status ?? -1) === 1
    : undefined;
  const automationIsCancelled = automation
    ? Number(automation?.status ?? -1) === 0
    : undefined;

  // get the block and transaction where the automation was created
  const { data: createdBlock, isLoading: isCreationBlockLoading } = useBlock({
    blockNumber: automationCreatedLog?.blockNumber,
  });

  const isLoadingBlocks = isCreationBlockLoading;

  const { data: creationTransaction, isLoading: isCreatedTransactionLoading } =
    useTransaction({
      chainId,
      hash: automationCreatedLog?.transactionHash,
    });
  // with the transaction fetched, we have the calldata and can decode things like the tasks and triggers
  const safeData = useDecodeSafeExecTransaction(creationTransaction?.input);

  const network = useMemo(() => {
    const _chainId = ChainId.ofInt(BigInt(chainId));
    if (_chainId === undefined) return undefined;
    return getNetworkByChainId(_chainId);
  }, [chainId]);

  const toggleAutomation = useCallback(async () => {
    const toastId = toast.loading("Waiting for approval...");

    try {
      setIsTogglingAutomation(true);
      const _chainId = ChainId.ofInt(BigInt(chainId));

      if (
        !automationCreatedLog ||
        !wallet ||
        !automation ||
        _chainId === undefined
      )
        return;

      const network = getNetworkByChainId(_chainId);
      if (!network) throw new Error("Network not found");

      const hash = await writeContractAsync({
        abi: automationManagerABI,
        address: automationCreatedLog.address,
        functionName: automationIsActive
          ? "pauseAutomation"
          : "unpauseAutomation",
        args: [safeAddress, automationCreatedLog.automationNonce],
        chainId,
        account: wallet?.account,
        chain: network.viemNetwork,
        __mode: "prepared",
      });

      // user approved, waiting for confirmation..
      toast.loading("Waiting for confirmation...", { id: toastId });
      const res = await waitForTransactionReceipt(wallet, { hash });
      if (res.status === "reverted")
        throw new Error("Failed to update automation status.");

      toast.success("Automation status updated.", { id: toastId });

      // refresh states
      refetchAutomation();
      client.invalidateQueries({
        queryKey: getAutomationLogKey("created", safeAddress, taskId),
      });
      client.invalidateQueries({
        queryKey: getAutomationLogKey("cancelled", safeAddress, taskId),
      });
    } catch (e) {
      const error = e as Error;
      toast.error(error.message.split("\n")[0], { id: toastId });
    } finally {
      setIsTogglingAutomation(false);
    }
  }, [
    automation,
    automationCreatedLog,
    automationIsActive,
    chainId,
    client,
    refetchAutomation,
    safeAddress,
    taskId,
    wallet,
    writeContractAsync,
  ]);

  // check if the user is on the wrong network
  const isWrongNetwork = useMemo(() => {
    return connectedChainId !== chainId;
  }, [connectedChainId, chainId]);

  const transactionId =
    automationTxIdData?.getAutomationTransaction?.transactionId;

  const expandedViewLink = transactionId
    ? `/builder/${transactionId}`
    : undefined;

  return (
    <PageWrapper
      title=""
      breadcrumbs={[
        { link: "/automations", title: "Automations" },
        { link: "", title: "Details" },
      ]}
    >
      {automationCreatedLogWithTypename ? (
        <Card className="p-3 px-2">
          <Table>
            <TableBody>
              <AutomationRow
                withLabel
                className="cursor-default hover:bg-transparent [&_td:last-child]:!border-r-0 [&_td]:!border-y-0 [&_td]:!border-l-0 [&_td]:border-r [&_td]:!border-divider [&_td]:!border-r-primary [&_td]:px-4 [&_td]:py-0"
                automation={automationCreatedLogWithTypename}
              />
            </TableBody>
          </Table>
        </Card>
      ) : (
        <div className="flex w-full flex-col items-center justify-center gap-4">
          <Skeleton className="h-[70px] w-full bg-white" />
          <div className="flex w-full items-start gap-4">
            <Skeleton className="h-72 w-full bg-white" />
            <Skeleton className="h-48 w-full bg-white" />
          </div>
        </div>
      )}

      {automationCreatedLog ? (
        <div className="mt-4 flex items-start gap-4">
          <Card className="w-full">
            <div className="mb-4 flex w-full flex-row items-center justify-between border-b border-divider pb-2">
              <p className="text-sm font-semibold">Details</p>
              {expandedViewLink && (
                <div className="flex items-center gap-2xs">
                  <p className="text-sm">Expand</p>
                  <LinkOrganization to={expandedViewLink} target="_blank">
                    <ArrowTopRightOnSquareIcon className="size-4" />
                  </LinkOrganization>
                </div>
              )}
            </div>
            {safeData ? (
              <StartAutomationTransactionDetails
                transactionId={transactionId}
                transactionIdLoading={isAutomationIdLoading}
                calldata={safeData.data}
                chainId={chainId.toString()}
              />
            ) : (
              <p className="text-sm">
                Something went wrong decoding transaction...
              </p>
            )}
            <div className="mt-3 grid gap-1 border-t pt-3">
              <div className="flex w-full justify-between text-sm font-medium text-body">
                <p>Transaction Hash</p>
                <div className="flex items-center gap-2xs">
                  <p>{truncate(automationCreatedLog.transactionHash)} </p>
                  {network ? (
                    <Link
                      to={`${network.explorerUrl}/tx/${automationCreatedLog.transactionHash}`}
                      target="_blank"
                      className="hover:opacity-70"
                    >
                      <ArrowTopRightOnSquareIcon className="h-4 w-4" />
                    </Link>
                  ) : (
                    <CopyButton
                      content={automationCreatedLog.transactionHash}
                    />
                  )}
                </div>
              </div>
              <div className="flex w-full justify-between text-sm font-medium text-body">
                <p>Gelato Task ID</p>
                <div className="flex items-center gap-2xs">
                  <p>{truncate(automationCreatedLog.taskId)} </p>
                  <Link
                    to={`https://app.gelato.network/functions/task/${automationCreatedLog.taskId}:${chainId}?origin=watchlist`}
                    target="_blank"
                    className="hover:opacity-70"
                  >
                    <ArrowTopRightOnSquareIcon className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
            {!automationIsCancelled && (
              <div className="align-right mt-5 grid grid-cols-2 gap-3">
                <CancelAutomationView
                  disabled={!isOwner || isTogglingAutomation}
                  taskId={taskId}
                  chainId={chainId}
                  automationNonce={automationCreatedLog.automationNonce}
                  safeAddress={safeAddress}
                />
                {automation !== undefined && (
                  <Tooltip
                    description={
                      isOwner ? null : "Only owners can perform this action"
                    }
                  >
                    <Button
                      variant="outline"
                      onClick={toggleAutomation}
                      disabled={
                        !isOwner ||
                        isTogglingAutomation ||
                        isLoadingLogs ||
                        isWrongNetwork
                      }
                      className="w-full"
                      loading={isTogglingAutomation}
                      icon={
                        automationIsActive ? (
                          <PauseIcon className="mr-3 h-4 w-4" />
                        ) : (
                          <PlayIcon className="mr-3 h-4 w-4" />
                        )
                      }
                    >
                      {automationIsActive ? "Pause" : "Resume"}
                    </Button>
                  </Tooltip>
                )}
                {(!isConnected || isWrongNetwork) && (
                  <div className="col-span-2">
                    <WalletConnectionAlert
                      type={!isConnected ? "no-connected" : "wrong-network"}
                      actionDescription="to update automation"
                    />
                  </div>
                )}
              </div>
            )}
          </Card>

          <AutomationViewTimeline
            advancedDetail={advancedDetail}
            setAdvancedDetail={setAdvancedDetail}
            gelatoChecks={gelatoChecks}
            automationManagerAddress={automationCreatedLog.address}
            chainId={chainId}
            loading={
              isAutomationLoading ||
              isLoadingBlocks ||
              isCreatedTransactionLoading ||
              isGelatoChecksLoading
            }
            safeAddress={safeAddress}
            taskId={automationCreatedLog.taskId}
            automationNonce={automationCreatedLog.automationNonce}
            createdBlock={createdBlock}
          />
        </div>
      ) : (
        <div className="mt-[100px] w-full justify-center">
          <CenteredSpinner />
        </div>
      )}
    </PageWrapper>
  );
};

export const AutomationView: React.FC = () => {
  const params = useParams();
  const validatedParams = React.useMemo(() => {
    if (!params["automationId"]) return null;
    const [safeAddress, taskId, chainId] = params["automationId"].split("-");
    if (!safeAddress || taskId === undefined || chainId === undefined)
      return null;
    // validate params cus they can be any arbitrary values
    if (
      !isAddress(safeAddress) ||
      !isHex(taskId) ||
      Number.isNaN(Number(chainId))
    )
      return null;
    return {
      safeAddress,
      taskId: taskId,
      chainId: Number(chainId),
    };
  }, [params]);

  if (!validatedParams) return <NavigateOrganization to="/automations" />;

  return (
    <AutomationViewPage
      safeAddress={validatedParams.safeAddress}
      taskId={validatedParams.taskId}
      chainId={validatedParams.chainId}
    />
  );
};
