import { getGraphQlClient } from "../../singletons/graphql";
import {
  DEACTIVATED_VALUE,
  getContractAddress,
  SpendingLimit,
  SpendingLimitTupleType,
} from "../..";
import { Address } from "../../types/Address";
import { ChainId } from "../../types/ChainId";
import { SPENDING_LIMITS_SET_LOGS } from "./docs";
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

export const getAllSpendingLimits = async (
  groupId: string,
  chainId: ChainId,
): Promise<ReadonlyMap<Address, ReadonlyArray<SpendingLimit>>> => {
  const client = getGraphQlClient(ChainId.ofIntOrThrow(BigInt(chainId)));
  if (!client) {
    throw new Error("GraphQL client not found");
  }

  const tokenAllowances = new Map<Address, SpendingLimit[]>();

  const result = await client.request(SPENDING_LIMITS_SET_LOGS, {
    groupId,
  });

  const spendingLimitsLogs = formatSpendingLimitsLogs(result, chainId);

  for (const log of spendingLimitsLogs) {
    if (log.spendingLimitHash === DEACTIVATED_VALUE) {
      tokenAllowances.set(log.tokenAddress, []);
    } else {
      const spendingLimits: SpendingLimit[] = log.spendingLimits.map((limit) =>
        SpendingLimit.schema.parse([
          limit.valueLimit,
          limit.timePeriod,
          limit.approvals,
        ]),
      );

      tokenAllowances.set(log.tokenAddress, spendingLimits);
    }
  }

  return tokenAllowances;
};
