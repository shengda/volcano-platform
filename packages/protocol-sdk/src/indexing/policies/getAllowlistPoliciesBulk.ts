import { AccessListSetEventEnriched } from "./types";
import { ChainId } from "../../types/ChainId";
import { Address } from "../../types/Address";
import { getGraphQlClient } from "../../singletons/graphql";
import {
  AllowlistPolicy,
  FunctionAccessTupleType,
  LegacyFunctionAccessTupleType,
  getContractAddress,
} from "../..";
import { ACCESS_LIST_SET_LOGS_BULK } from "./docs";
import { AbiCoder } from "ethers";
import { LOG } from "../../logs/logger";

const abiCoder = AbiCoder.defaultAbiCoder();

const formatAccessListSetLogs = (
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  result: any,
  chainId: ChainId,
): AccessListSetEventEnriched[] => {
  const allowlistPolicyAddress = getContractAddress(chainId, "allowlistPolicy");

  return result.accessListSets.map((log) => ({
    chainId: Number(chainId),
    ...log,
    policyHash: log.accesslistHash,
    address: allowlistPolicyAddress,
    functionAccesses: (() => {
      let decoded;
      let approvalIndex: number = 3;
      try {
        decoded = abiCoder.decode(
          [`${FunctionAccessTupleType}[]`],
          log.functionAccesses,
        );
      } catch (e) {
        LOG.info("Failed to decode function accesses, trying legacy");
        decoded = abiCoder.decode(
          [`${LegacyFunctionAccessTupleType}[]`],
          log.functionAccesses,
        );
        approvalIndex = 2;
      }

      return decoded[0].map((access) => {
        return {
          sig: access[0],
          valueLimit: access[1],
          approvals: access[approvalIndex],
        };
      });
    })(),
  }));
};

export const getAllAllowlistPoliciesBulk = async (
  groupIds: readonly string[],
  chainId: ChainId,
): Promise<Map<string, ReadonlyMap<Address, AllowlistPolicy[]>>> => {
  const client = getGraphQlClient(ChainId.ofIntOrThrow(BigInt(chainId)));
  if (!client) {
    throw new Error("GraphQL client not found");
  }

  const result = await client.request(ACCESS_LIST_SET_LOGS_BULK, {
    groupIds,
  });
  const accessListSets = formatAccessListSetLogs(result, chainId);

  const allowlistPoliciesByGroupId = new Map<
    string,
    Map<Address, AllowlistPolicy[]>
  >();
  for (const log of accessListSets) {
    const target: Address = Address.ofStringOrThrow(log.target);
    const groupId = log.groupId;

    if (!allowlistPoliciesByGroupId.has(groupId)) {
      allowlistPoliciesByGroupId.set(
        groupId,
        new Map<Address, AllowlistPolicy[]>(),
      );
    }

    if (!allowlistPoliciesByGroupId.get(groupId)!.has(target)) {
      allowlistPoliciesByGroupId.get(groupId)!.set(target, []);
    }

    allowlistPoliciesByGroupId.get(groupId)!.get(target)!.push({
      target,
      policyHash: log.policyHash,
      functionAccesses: log.functionAccesses,
    });
  }

  return allowlistPoliciesByGroupId;
};
