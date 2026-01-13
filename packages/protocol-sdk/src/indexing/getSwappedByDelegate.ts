import { getContractAddress, getProvider } from "..";
import { ChainId } from "../types/ChainId";
import { Address } from "../types/Address";
import { SwapLimitPolicy, SwapLimitPolicy__factory } from "@fountain/solidity";

type AllTimePeriodsSwappedStruct = Readonly<{
  hourlySwapped: bigint;
  dailySwapped: bigint;
  weeklySwapped: bigint;
  monthlySwapped: bigint;
  hourlyReset: bigint;
  dailyReset: bigint;
  weeklyReset: bigint;
  monthlyReset: bigint;
}>;

/**
 * Get the amount of token swapped by a delegate.
 *
 * @param chainId The chain id.
 * @param delegateAddress The address of the delegate.
 * @param inputTokenAddress The address of the input token.
 * @param outputTokenAddress The address of the output token.
 * @param safeAddress The address of the safe.
 *
 * @returns The amount spent by the delegate for all time periods.
 */
export const getSwappedByDelegate = async ({
  chainId,
  delegateAddress,
  inputTokenAddress,
  outputTokenAddress,
  safeAddress,
}: {
  chainId: ChainId;
  delegateAddress: Address;
  inputTokenAddress: Address;
  outputTokenAddress: Address;
  safeAddress: Address;
}): Promise<Readonly<AllTimePeriodsSwappedStruct>> => {
  const moduleAddress = getContractAddress(chainId, "swapLimitPolicy");

  const provider = getProvider(chainId);
  if (!provider) {
    throw new Error("Provider not found");
  }
  const swapLimitContract: SwapLimitPolicy = SwapLimitPolicy__factory.connect(
    moduleAddress,
    provider,
  );

  if (!swapLimitContract) {
    throw new Error("SwapLimitPolicy contract not found");
  }

  const delegateSpending = await swapLimitContract.getSpentPerTimePeriod(
    safeAddress,
    delegateAddress,
    inputTokenAddress,
    outputTokenAddress,
  );

  return {
    hourlySwapped: delegateSpending.hourlySpent,
    dailySwapped: delegateSpending.dailySpent,
    weeklySwapped: delegateSpending.weeklySpent,
    monthlySwapped: delegateSpending.monthlySpent,
    hourlyReset: delegateSpending.hourlyReset,
    dailyReset: delegateSpending.dailyReset,
    weeklyReset: delegateSpending.weeklyReset,
    monthlyReset: delegateSpending.monthlyReset,
  };
};
