import { ethers } from "ethers";
import { getProvider } from "../singletons";
import {
  DEACTIVATED_VALUE,
  POLICIES_DEPLOYMENT_BLOCK,
  getContractAddress,
  policyManagerInterface,
} from "..";
import { ChainId } from "../types/ChainId";
import { Address } from "../types/Address";

export const getAllGroupPolicyAccess = async (
  groupId: string,
  chainId: ChainId,
): Promise<readonly Address[]> => {
  const moduleAddress = getContractAddress(chainId, "policyManager");
  const provider = getProvider(chainId);
  if (!provider) {
    throw new Error("Provider not found");
  }

  // TODO: load this from cache
  const groupPolicyAccess = new Set<Address>();

  const addGroupPolicyAccessTopics = policyManagerInterface.encodeFilterTopics(
    "GroupPolicyAccessSet",
    [groupId],
  );

  const policyManagerContract = new ethers.Contract(
    moduleAddress,
    policyManagerInterface,
    provider,
  );

  const addGroupPolicyAccessLogs = await policyManagerContract.queryFilter(
    addGroupPolicyAccessTopics,
    POLICIES_DEPLOYMENT_BLOCK[chainId.toString()] || 0,
  );

  if (addGroupPolicyAccessLogs.length !== 0) {
    const latestEvent =
      addGroupPolicyAccessLogs[addGroupPolicyAccessLogs.length - 1];
    if (latestEvent === undefined || !("args" in latestEvent))
      throw new Error("Invalid event data");

    const { args } = latestEvent;
    const policyHash: string = args[1];
    const policyAddresses: Address[] = args[2].map((a: string) =>
      Address.ofStringOrThrow(a),
    );

    if (policyHash !== DEACTIVATED_VALUE) {
      for (const policyAddress of policyAddresses) {
        groupPolicyAccess.add(policyAddress);
      }
    }
  }

  // TODO: push to cache and sync

  return Array.from(groupPolicyAccess);
};
