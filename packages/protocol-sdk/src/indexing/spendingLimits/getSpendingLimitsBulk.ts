import { getGraphQlClient } from "../../singletons/graphql";
import {
  DEACTIVATED_VALUE,
  getContractAddress,
  SpendingLimit,
  SpendingLimitTupleType,
} from "../..";
import { Address } from "../../types/Address";
import { ChainId } from "../../types/ChainId";
import { SPENDING_LIMITS_SET_LOGS_BULK } from "./docs";
import { SpendingLimitsSetEventEnriched } from "./types";
import { AbiCoder } from "ethers";

const abiCoder = AbiCoder.defaultAbiCoder();

const formatSpendingLimitsLogs = (
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  result: any,
  chainId: ChainId,
): SpendingLimitsSetEventEnriched[] => {
  const spendingLimitPolicyAddress = getContractAddress(chainId, "spending");

  return result?.spendingLimitsSets.map((event) => ({
    chainId: Number(chainId),
    ...event,
    tokenAddress: Address.ofStringOrThrow(event.token),
    spendingLimits: (() => {
      const limitsDecoded = abiCoder.decode(
        [`${SpendingLimitTupleType}[]`],
        event.limits,
      );

      return limitsDecoded[0].map((innerLim) => ({
        valueLimit: innerLim[0],
        timePeriod: innerLim[1],
        approvals: innerLim[2],
      }));
    })(),

    address: spendingLimitPolicyAddress,
    eventName: "SpendingLimitsSet",
  }));
};

export const getAllSpendingLimitsBulk = async (
  groupIds: readonly string[],
  chainId: ChainId,
): Promise<Map<string, Map<Address, SpendingLimit[]>>> => {
  const client = getGraphQlClient(ChainId.ofIntOrThrow(BigInt(chainId)));
  if (!client) {
    throw new Error("GraphQL client not found");
  }

  const result = await client.request(SPENDING_LIMITS_SET_LOGS_BULK, {
    groupIds,
  });

  const spendingLimitsLogs = formatSpendingLimitsLogs(result, chainId);

  const spendingLimitsByGroupId = spendingLimitsLogs.reduce((acc, log) => {
    if (!acc.has(log.groupId)) {
      acc.set(log.groupId, []);
    }

    acc.get(log.groupId)!.push(log);

    return acc;
  }, new Map<string, SpendingLimitsSetEventEnriched[]>());

  const tokenAllowancesByGroupId = new Map<
    string,
    Map<Address, SpendingLimit[]>
  >();

  for (const [groupId, logs] of spendingLimitsByGroupId.entries()) {
    const tokenAllowances = new Map<Address, SpendingLimit[]>();
    for (const log of logs) {
      if (log.spendingLimitHash === DEACTIVATED_VALUE) {
        tokenAllowances.set(log.tokenAddress, []);
      } else {
        const spendingLimits: SpendingLimit[] = log.spendingLimits.map(
          (limit) =>
            SpendingLimit.schema.parse([
              limit.valueLimit,
              limit.timePeriod,
              limit.approvals,
            ]),
        );

        tokenAllowances.set(log.tokenAddress, spendingLimits);
      }
    }
    tokenAllowancesByGroupId.set(groupId, tokenAllowances);
  }
  return tokenAllowancesByGroupId;
};
