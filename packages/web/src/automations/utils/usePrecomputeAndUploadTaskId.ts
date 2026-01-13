import { useAddSecretsToTaskId } from "../../transactions/hooks/useAddSecretsToTaskId";
import { CreateAutomationRequest } from "../types";
import {
  precomputeOffchainTaskId,
  precomputeOnchainTaskId,
} from "@fountain/protocol-sdk/src/automations";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";

export const usePrecomputeAndUploadTaskId = () => {
  const { addSecretsToTaskId } = useAddSecretsToTaskId();
  return async ({
    automationRequest,
    safeAddress,
    chainId,
  }: {
    automationRequest: CreateAutomationRequest;
    safeAddress: Address;
    chainId: ChainId;
  }) => {
    let taskId;
    try {
      if (automationRequest?.type === "offchain") {
        taskId = await precomputeOffchainTaskId({
          request: automationRequest.data,
          safeAddress,
          chainId,
        });

        try {
          await addSecretsToTaskId({
            variables: {
              input: {
                chainId,
                taskId,
              },
            },
          });
        } catch (e) {
          console.error(e);
        }
      } else if (automationRequest?.type === "onchain") {
        taskId = await precomputeOnchainTaskId({
          request: automationRequest.data,
          safeAddress,
          chainId,
        });
      } else {
        // not an automation, do nothing
      }
    } catch (e) {
      console.error(e);
    }
    return taskId;
  };
};
