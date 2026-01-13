import { getContractAddress, getProvider } from "..";
import { ChainId } from "../types/ChainId";
import { Address } from "../types/Address";
import {
  SpendingLimitPolicy,
  SpendingLimitPolicy__factory,
} from "@fountain/solidity";

type AllTimePeriodsSpentStruct = Readonly<{
  tokenAddress: Address;
  hourlySpent: bigint;
  dailySpent: bigint;
  weeklySpent: bigint;
  monthlySpent: bigint;
  hourlyReset: bigint;
  dailyReset: bigint;
  weeklyReset: bigint;
  monthlyReset: bigint;
}>;

/**
 * Get the amount spent by a delegate for a given token and safe.
 *
 * @param chainId The chain id.
 * @param delegateAddress The address of the delegate.
 * @param tokenAddress The address of the token.
 * @param safeAddress The address of the safe.
 *
 * @returns The amount spent by the delegate for all time periods.
 */
export const getSpentByDelegate = async (
  chainId: ChainId,
  delegateAddress: Address,
  tokenAddress: Address,
  safeAddress: Address,
): Promise<Readonly<AllTimePeriodsSpentStruct>> => {
  const moduleAddress = getContractAddress(chainId, "spending");

  const provider = getProvider(chainId);
  if (!provider) {
    throw new Error("Provider not found");
  }
  const spendingLimitContract: SpendingLimitPolicy =
    SpendingLimitPolicy__factory.connect(moduleAddress, provider);
  if (!spendingLimitContract) {
    throw new Error("SpendingLimitPolicy contract not found");
  }

  const delegateSpending = await spendingLimitContract.getSpentPerTimePeriod(
    safeAddress,
    delegateAddress,
    tokenAddress,
  );

  return {
    tokenAddress,
    hourlySpent: delegateSpending.hourlySpent,
    dailySpent: delegateSpending.dailySpent,
    weeklySpent: delegateSpending.weeklySpent,
    monthlySpent: delegateSpending.monthlySpent,
    hourlyReset: delegateSpending.hourlyReset,
    dailyReset: delegateSpending.dailyReset,
    weeklyReset: delegateSpending.weeklyReset,
    monthlyReset: delegateSpending.monthlyReset,
  };
};
