import {
  TransactionBuilderRemovePositionTask,
  TransactionBuilderTaskType,
} from "../automations/transaction-builder/tasks-editor/tasks.types";
import { generateRandomString } from "../lib/utils";
import { NULL_DECODED_DATA_STRUCT } from "../transactions/constants";
import { AddressType } from "../utils/addresses";
import { DecodeAutomationArgs } from "./types";
import { useDecodeCreateSafeIntentRequest } from "./useDecodeCreateSafeIntentRequest";
import { useAccount } from "wagmi";

export const useDecodeSafeIntent = (props: DecodeAutomationArgs) => {
  const { isConnected } = useAccount();
  const { data: removePositionData, isLoading } =
    useDecodeCreateSafeIntentRequest(props);

  if (!isConnected || !removePositionData) {
    return { data: NULL_DECODED_DATA_STRUCT, loading: false };
  }

  if (isLoading) {
    return { data: NULL_DECODED_DATA_STRUCT, loading: true };
  }

  const task: TransactionBuilderRemovePositionTask = {
    id: generateRandomString(),
    type: TransactionBuilderTaskType.RemovePosition,
    data: removePositionData,
  };

  return {
    data: {
      tasks: { tasks: [task] },
      triggers: { triggers: undefined, count: 0 },
      schedule: { schedule: undefined },
      approvers: { approvers: [] as AddressType[] },
      isSingleExec: undefined,
      maxExecutions: undefined,
      deadline: undefined,
    },
    loading: false,
  };
};
