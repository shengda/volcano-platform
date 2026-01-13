import { ScheduleUI } from "../../../automations/ScheduleUI";
import { TriggersTreeUI } from "../../../automations/TriggersTreeUI";
import { useGetAutomationName } from "../../../automations/hooks/useGetAutomationName";
import { Spinner } from "../../../components/ui/Spinner";
import { useDecodeStartAutomationTransaction } from "../../../hooks/useDecodeStartAutomationTransaction";
import { TasksDetails } from "../../../transactions/components/transaction-details/TasksDetails";
import { Accordion, UserAvatar } from "../../../ui";
import { truncate } from "../../../utils";
import {
  getAddressFromAddressType,
  getAddressIdentifier,
} from "../../../utils/addresses";
import { useCustomSmartContractsAbisByAddress } from "../../hooks/useCustomSmartContractsAbis";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import * as React from "react";

type Props = {
  chainId: string;
  calldata: string;
  transactionId: string | undefined;
  transactionIdLoading?: boolean;
};

export const StartAutomationTransactionDetails: React.FC<Props> = ({
  chainId,
  calldata,
  transactionId,
  transactionIdLoading,
}) => {
  const { data: decodeData, loading: loadingDecode } =
    useDecodeStartAutomationTransaction({
      chainId,
      calldata,
      skip: !transactionId,
    });
  const {
    approvers: { approvers },
    tasks: { tasks },
    triggers: { triggers },
    schedule: { schedule },
    maxExecutions,
    deadline,
    isSingleExec,
  } = decodeData;

  const { data, loading: automationNameLoading } =
    useGetAutomationName(transactionId);

  const { existingAbis } = useCustomSmartContractsAbisByAddress(
    ChainId.ofStringOrThrow(chainId),
  );

  const automationName = data?.getAutomationTransaction?.name ?? "Unnamed";

  return (
    <div className="flex flex-col gap-sm">
      <div className="border-b border-divider pb-3">
        <div className="w-full text-sm text-body">
          <div className="flex w-full items-center justify-between">
            <p className="font-bold text-headings">Name</p>
            {automationNameLoading || transactionIdLoading || loadingDecode ? (
              <Spinner />
            ) : (
              <p className="font-semibold">{automationName}</p>
            )}
          </div>
        </div>
      </div>
      {schedule && (
        <div className="border-b border-divider pb-5">
          <ScheduleUI
            isSingleExec={isSingleExec}
            trigger={schedule}
            maxExecutions={maxExecutions}
            deadline={deadline}
          />
        </div>
      )}
      {triggers && (
        <Accordion
          classes={{
            root: "p-0 space-y-2 rounded-none",
            iconClass: "h-5 w-5 cursor-pointer",
          }}
          label={<p className="w-full text-sm font-bold">Triggers</p>}
        >
          <TriggersTreeUI triggers={triggers} chainId={chainId} />
        </Accordion>
      )}
      <TasksDetails tasks={tasks} existingAbis={existingAbis} />
      {approvers && approvers.length > 0 && (
        <Accordion
          classes={{
            root: "p-0 space-y-2",
            iconClass: "h-5 w-5 cursor-pointer",
          }}
          label={<p className="w-full text-sm font-bold">Sign Off</p>}
        >
          <div className="flex items-start justify-between">
            <p className="text-sm">Signers:</p>
            <div className="flex flex-col items-end gap-2">
              {approvers.map((approver) => (
                <div
                  key={getAddressIdentifier(approver)}
                  className="flex items-center gap-2"
                >
                  <UserAvatar
                    name={approver.name}
                    size="sm"
                    className="h-5 w-5"
                  />
                  <p className="text-sm">{approver.name}</p>
                  <p className="border-l border-divider pl-2 text-sm text-gray-400">
                    {truncate(getAddressFromAddressType(approver))}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Accordion>
      )}
    </div>
  );
};
