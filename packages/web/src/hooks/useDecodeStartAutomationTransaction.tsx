import { NULL_DECODED_DATA_STRUCT } from "../transactions/constants";
import { DecodeAutomationArgs } from "./types";
import { useDecodeStartOffchainAutomationTransaction } from "./useDecodeStartOffchainAutomationTransaction";
import { useDecodeStartOnchainAutomationTransaction } from "./useDecodeStartOnchainAutomationTransaction";
import { MaxUint256 } from "ethers";

export const useDecodeStartAutomationTransaction = (
  props: DecodeAutomationArgs,
) => {
  const { data: onchainAutomation, loading: loadingOnchain } =
    useDecodeStartOnchainAutomationTransaction(props);
  const { data: offchainAutomation, loading: loadingOffchain } =
    useDecodeStartOffchainAutomationTransaction(props);

  const loading = loadingOnchain || loadingOffchain;

  if (loading) {
    return { data: NULL_DECODED_DATA_STRUCT, loading: true };
  }

  if (onchainAutomation.tasks.tasks && offchainAutomation.tasks.tasks) {
    throw new Error(
      "Transaction was decoded as both onchain and offchain automation. This should not happen.",
    );
  }
  // both onchainAutomation and offchainAutomation can be null if the calldata is for an intent
  // if no tasks defined at all
  if (
    !onchainAutomation.tasks.tasks?.length &&
    !offchainAutomation.tasks.tasks?.length &&
    props.throwIfEmpty
  ) {
    throw new Error("No tasks found in decoded automation");
  }

  if (onchainAutomation.tasks.tasks) {
    return {
      data: {
        approvers: onchainAutomation.approvers,
        tasks: onchainAutomation.tasks,
        triggers: onchainAutomation.triggers,
        schedule: onchainAutomation.schedule,
        isSingleExec: onchainAutomation.isSingleExec,
        maxExecutions:
          onchainAutomation.maxExecutions === MaxUint256
            ? undefined
            : Number(onchainAutomation.maxExecutions),
        deadline:
          onchainAutomation.deadline === MaxUint256
            ? undefined
            : onchainAutomation.deadline,
      },
      loading: false,
    };
  } else if (offchainAutomation.tasks.tasks) {
    return {
      data: {
        approvers: offchainAutomation.approvers,
        tasks: offchainAutomation.tasks,
        triggers: offchainAutomation.triggers,
        schedule: offchainAutomation.schedule,
        isSingleExec: offchainAutomation.isSingleExec,
        maxExecutions:
          offchainAutomation.maxExecutions === MaxUint256
            ? undefined
            : Number(offchainAutomation.maxExecutions),
        deadline:
          offchainAutomation.deadline === MaxUint256
            ? undefined
            : offchainAutomation.deadline,
      },
      loading: false,
    };
  } else {
    return {
      data: NULL_DECODED_DATA_STRUCT,
      loading: false,
    };
  }
};
