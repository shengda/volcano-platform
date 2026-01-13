import { AbiCoder } from "ethers";
import { getContractAddress, getProviderOrThrow } from "..";
import { Address } from "../types/Address";
import { ChainId } from "../types/ChainId";
import {
  encodeAutomationManagerAction,
  OffchainAutomationRequest,
  AutomationRequest,
  PRECOMPUTE_OFFCHAIN_TASK_ID,
  PRECOMPUTE_ONCHAIN_TASK_ID,
} from "./types";

const abiCoder = AbiCoder.defaultAbiCoder();

export const precomputeOffchainTaskId = async ({
  request,
  safeAddress,
  chainId,
}: {
  request: OffchainAutomationRequest;
  safeAddress: Address;
  chainId: ChainId;
}) => {
  const getOffchainTaskIdRequest = encodeAutomationManagerAction({
    type: PRECOMPUTE_OFFCHAIN_TASK_ID,
    request: request,
    safeAddress,
  });
  const automationManagerAddress = getContractAddress(
    chainId,
    "automationManager",
  );
  const provider = getProviderOrThrow(chainId);

  const lowLevelCallResult = await provider.call({
    to: automationManagerAddress,
    data: getOffchainTaskIdRequest,
    value: "0",
  });
  const decodedLowLevel = abiCoder.decode(["bytes32"], lowLevelCallResult);
  const taskId = decodedLowLevel[0];
  return taskId;
};

export const precomputeOnchainTaskId = async ({
  request,
  safeAddress,
  chainId,
}: {
  request: AutomationRequest;
  safeAddress: Address;
  chainId: ChainId;
}) => {
  const getOnchainTaskIdRequest = encodeAutomationManagerAction({
    type: PRECOMPUTE_ONCHAIN_TASK_ID,
    request: request,
    safeAddress,
  });
  const automationManagerAddress = getContractAddress(
    chainId,
    "automationManager",
  );
  const provider = getProviderOrThrow(chainId);

  const lowLevelCallResult = await provider.call({
    to: automationManagerAddress,
    data: getOnchainTaskIdRequest,
    value: "0",
  });
  const decodedLowLevel = abiCoder.decode(["bytes32"], lowLevelCallResult);
  const taskId = decodedLowLevel[0];
  return taskId;
};
