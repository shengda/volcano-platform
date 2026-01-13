import { AccessListSetEventEnriched } from "./types";
import { ChainId } from "../../types/ChainId";
import { Address } from "../../types/Address";
import { getGraphQlClient } from "../../singletons/graphql";
import {
  AllowlistPolicy,
  FunctionAccessTupleType,
  getContractAddress,
} from "../../..";
import {
  ACCESS_LIST_SET_LOGS,
  ACCESS_LIST_SET_LOGS_WITH_TO_BLOCK,
} from "./docs";
import { AbiCoder } from "ethers";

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
      const decoded = abiCoder.decode(
        [`${FunctionAccessTupleType}[]`],
        log.functionAccesses,
      );

      return decoded[0].map((access) => {
        return {
          sig: access[0],
          valueLimit: access[1],
          operation: access[2],
          approvals: access[3],
        };
      });
    })(),
  }));
};

export const getAllAllowlistPolicies = async (
  groupId: string,
  chainId: ChainId,
  toBlock?: number,
): Promise<ReadonlyMap<Address, AllowlistPolicy>> => {
  const client = getGraphQlClient(ChainId.ofIntOrThrow(BigInt(chainId)));
  if (!client) {
    throw new Error("GraphQL client not found");
  }

  const allowlistPolicies = new Map<Address, AllowlistPolicy>();

  let accessListSets: AccessListSetEventEnriched[];
  if (toBlock) {
    const result = await client.request(ACCESS_LIST_SET_LOGS_WITH_TO_BLOCK, {
      groupId,
      toBlock,
    });
    accessListSets = formatAccessListSetLogs(result, chainId);
  } else {
    const result = await client.request(ACCESS_LIST_SET_LOGS, {
      groupId,
    });
    accessListSets = formatAccessListSetLogs(result, chainId);
  }

  for (const log of accessListSets) {
    const target: Address = Address.ofStringOrThrow(log.target);

    allowlistPolicies.set(target, {
      target,
      policyHash: log.policyHash,
      functionAccesses: log.functionAccesses,
    });
  }

  return allowlistPolicies;
};
