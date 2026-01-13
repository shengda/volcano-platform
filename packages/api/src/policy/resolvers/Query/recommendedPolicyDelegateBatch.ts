import { getSafeById } from "../../../safe/resolvers/Query/safe";
import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { getNextTransactionIndex } from "@fountain/drizzle/src/transaction/database/getNextTransactionIndex";
import { findBestPolicyFromBatchList } from "@fountain/drizzle/src/transaction/util/batchHelpers";
import {
  getRecommendedSmartContractTransactionPolicies,
  getRecommendedSwapPolicies,
  getRecommendedTransferPolicies,
} from "@fountain/drizzle/src/transaction/util/getRecommendedPolicy";
import { PoliciesAndApprovalsRequired } from "@fountain/drizzle/src/transaction/util/types";
import { NO_SAFE_AT_ADDRESS, SafeCache } from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";

export const recommendedPolicyDelegateBatch: NonNullable<
  QueryResolvers["recommendedPolicyDelegateBatch"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  const dbSafe = await getSafeById(input.safeId);
  assertOrganizationAccess(authInfo.user, dbSafe.organizationId);

  const safeAddress = Address.ofString(dbSafe.address);
  if (safeAddress === undefined) throw new Error("Invalid address");

  const chainId = dbSafe.chainId;

  const safeInstance = await SafeCache.INSTANCE.getOrFetchSafe(
    chainId,
    safeAddress,
  );
  if (safeInstance === NO_SAFE_AT_ADDRESS) {
    throw new Error("No safe found at address");
  }

  let delegateAddress: Address | undefined;

  // for each transfer, get the recommended policies amalgam

  const allPoliciesAndApprovalsRequired: Readonly<
    PoliciesAndApprovalsRequired[]
  >[] = [];

  if (input.transfers?.length) {
    for (let i = 0; i < input.transfers?.length; i++) {
      const transfer = input.transfers[i];
      if (!transfer) {
        continue;
      }
      delegateAddress = transfer.delegateAddress;
      const localTransferPolicy = await getRecommendedTransferPolicies({
        chainId,
        safeAddress,
        delegateAddress: transfer.delegateAddress,
        tokenAddress: transfer.contractAddress,
        toAddress: transfer.toAddress,
        spendAmount: transfer.amount,
      });
      if (localTransferPolicy) {
        allPoliciesAndApprovalsRequired.push(localTransferPolicy);
      } else {
        throw new Error("No policy rule found for the delegate");
      }
    }
  }
  if (input.swaps?.length) {
    for (let i = 0; i < input.swaps?.length; i++) {
      const swap = input.swaps[i];
      if (!swap) {
        continue;
      }
      delegateAddress = swap.delegateAddress;
      const recommendedLocalSwap = await getRecommendedSwapPolicies({
        chainId,
        safeAddress,
        delegateAddress: swap.delegateAddress,
        sellToken: swap.sellToken as Address,
        buyToken: swap.buyToken as Address,
        sellAmount: swap.sellAmount,
        buyAmount: swap.buyAmount,
      });
      if (recommendedLocalSwap) {
        allPoliciesAndApprovalsRequired.push(recommendedLocalSwap);
      } else {
        throw new Error("No policy rule found for the delegate");
      }
    }
  }
  if (input.smartContracts?.length) {
    for (let i = 0; i < input.smartContracts.length; i++) {
      const smartContract = input.smartContracts[i];
      if (!smartContract) {
        continue;
      }
      delegateAddress = smartContract.delegateAddress;
      const localContractPolicy =
        await getRecommendedSmartContractTransactionPolicies({
          chainId,
          safeAddress,
          data: smartContract.data,
          delegateAddress: smartContract.delegateAddress,
          contractAddress: smartContract.to,
          value: smartContract.value.toString(),
        });

      if (localContractPolicy) {
        allPoliciesAndApprovalsRequired.push(localContractPolicy);
      } else {
        throw new Error("No policy rule found for the delegate");
      }
    }
  }

  if (!delegateAddress) {
    throw new Error("No delegate address found");
  }

  const sortedPolicies = findBestPolicyFromBatchList(
    allPoliciesAndApprovalsRequired,
  );
  const bestOne = sortedPolicies?.[0];

  if (!bestOne) {
    throw new Error("No policy rule found for the delegate");
  }

  const nextTransactionIndex = await getNextTransactionIndex({
    safeId: dbSafe.id,
    delegate: delegateAddress,
  });
  const finalReturn = {
    policyRules: {
      groupId: bestOne.recommendedPolicy.groupId,
      delegates: [...bestOne.recommendedPolicy.delegates],
      transferControls: [...bestOne.recommendedPolicy.transferControls],
      allowlistPolicies: [...bestOne.recommendedPolicy.allowlistPolicies],
      swapPolicies: [...bestOne.recommendedPolicy.swapPolicies],
    },
    nextTransactionIndex: BigInt(nextTransactionIndex),
    approvalThreshold: BigInt(bestOne?.confirmationsRequired),
  };

  return finalReturn;
};
