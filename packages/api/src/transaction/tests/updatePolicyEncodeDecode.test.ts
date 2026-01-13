import {
  PolicyRulesInput,
  TimePeriod as TimePeriodGql,
} from "../../../test/graphql/generated/graphql";
import { mapPolicyRulesInput } from "../resolvers/Mutation/createUpdatePolicyTransaction";
import {
  MetaTransactionData,
  PolicyChange,
  encodeMultiSendPolicyChange,
} from "@fountain/protocol-sdk";
import {
  ADD_DELEGATES_TO_GROUP_POLICY_TAG,
  INITIALIZE_EDITOR_POLICY_TAG,
  PolicyManagerChange,
  PolicyRules as PolicyRulesSchema,
  decodePolicyManagerChanges,
} from "@fountain/protocol-sdk/src/policies/policy-manager/types";
import {
  ADD_DESTINATIONS_POLICY_TAG,
  ADD_SPENDING_LIMITS_POLICY_TAG,
  SpendingLimit,
  SpendingLimitPolicyChange,
  decodeSpendingLimitPolicyChanges,
} from "@fountain/protocol-sdk/src/policies/spending-limit-policy/types";
import { decodeMultiCallData } from "@fountain/protocol-sdk/src/safe/multi-call";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { Wallet, hexlify, randomBytes } from "ethers";
import {
  MetaTransaction,
  decodeMulti as decodeMultiSend,
} from "ethers-multisend";
import { expect, it } from "vitest";

function randomHexBytes(length: number): string {
  return hexlify(randomBytes(length));
}

function randomBytes32(): string {
  return randomHexBytes(32);
}

export const randomAddress = () =>
  Address.ofStringOrThrow(Wallet.createRandom().address);

function generateRandomPolicyRulesInput(groupId: string): PolicyRulesInput[] {
  const delegateAddress = randomAddress();

  const tokenAddress1 = randomAddress();
  const tokenAddress2 = randomAddress();

  const destinationAddress1 = randomAddress();
  const destinationAddress2 = randomAddress();

  const policyRulesInput: PolicyRulesInput[] = [
    {
      groupId: groupId,
      delegates: [delegateAddress],
      transferControls: [
        {
          tokenAddress: tokenAddress1,
          destinations: [destinationAddress1],
          spendingLimits: [
            {
              valueLimit: BigInt(1_000_000),
              approvals: BigInt(1),
              timePeriod: TimePeriodGql.Daily,
            },
            {
              valueLimit: BigInt(2_000_000),
              approvals: BigInt(2),
              timePeriod: TimePeriodGql.Daily,
            },
          ],
        },
        {
          tokenAddress: tokenAddress2,
          destinations: [destinationAddress2],
          spendingLimits: [
            {
              valueLimit: BigInt(1_000_000),
              approvals: BigInt(2),
              timePeriod: TimePeriodGql.Daily,
            },
          ],
        },
      ],
      allowlistPolicies: [],
      swapPolicies: [],
    },
  ];

  return policyRulesInput;
}

it("builds a multicall + multisend transaction to create a policy and decodes it properly", async () => {
  const groupId = randomBytes32();

  const policyRulesInput: PolicyRulesInput[] =
    generateRandomPolicyRulesInput(groupId);

  const policyRules: PolicyRulesSchema[] =
    mapPolicyRulesInput(policyRulesInput);

  const policyManagerChanges: PolicyManagerChange[] = [];
  const spendingLimitPolicyChanges: SpendingLimitPolicyChange[] = [];
  const policyChanges: PolicyChange[] = [];

  // manually generate the policy manager and spending limit policy change transactions
  for (const policyRule of policyRules) {
    policyManagerChanges.push({
      type: INITIALIZE_EDITOR_POLICY_TAG,
      groupId,
    });

    // also push fresh delegates array to new groupId
    policyManagerChanges.push({
      type: ADD_DELEGATES_TO_GROUP_POLICY_TAG,
      groupId,
      delegates: policyRule.delegates,
    });

    for (const transferControl of policyRule.transferControls) {
      const tokenAddress = transferControl.tokenAddress;
      const destinations = transferControl.destinations;
      const spendingLimits = transferControl.spendingLimits;

      // sort spendingLimits by time period and value limit increasing
      // dont need to check for "new" or "old" spending limits, hashed anyways
      const sortedSpendingLimits = spendingLimits.toSorted(
        SpendingLimit.comparator,
      );

      spendingLimitPolicyChanges.push({
        type: ADD_SPENDING_LIMITS_POLICY_TAG,
        groupId,
        token: tokenAddress,
        limits: sortedSpendingLimits,
      });

      spendingLimitPolicyChanges.push({
        type: ADD_DESTINATIONS_POLICY_TAG,
        groupId,
        token: tokenAddress,
        destinations: destinations,
      });
    }

    policyChanges.push(...policyManagerChanges);
    policyChanges.push(...spendingLimitPolicyChanges);
  }

  // encode one multi call for each contract, and one final multi send transaction
  const multiSendTransactionData: MetaTransaction = encodeMultiSendPolicyChange(
    ChainId.ETH_SEPOLIA,
    policyChanges,
  );

  // decode multi send data to get the policy changes as multi calls
  const decodedMultiSend: MetaTransactionData[] = decodeMultiSend(
    multiSendTransactionData.data,
  );

  // we know the first call is the policy manager multi call
  // because we manually build the policy changes.
  const policyManagerMultiCallData = decodedMultiSend[0]?.data;

  expect(policyManagerMultiCallData).toBeDefined();

  // decode policy manager multi call
  if (policyManagerMultiCallData) {
    const decodedPolicyManagerMultiCalls = decodeMultiCallData(
      policyManagerMultiCallData,
    );

    // for each policy rule decode the proper call
    const decoded = decodePolicyManagerChanges(decodedPolicyManagerMultiCalls);

    for (let i = 0; i < decoded.length; i++) {
      const originalChange = policyManagerChanges[i];
      if (originalChange === undefined)
        throw new Error("Original change is undefined");

      const decodedChange = decoded[i];
      if (decodedChange === undefined)
        throw new Error("Decoded change is undefined");

      expect(decodedChange.groupId).to.equal(originalChange.groupId);
      expect(decodedChange.type).to.equal(originalChange.type);

      if (
        decodedChange.type === ADD_DELEGATES_TO_GROUP_POLICY_TAG &&
        originalChange.type === ADD_DELEGATES_TO_GROUP_POLICY_TAG
      ) {
        // check delegates one by one
        for (let j = 0; j < decodedChange.delegates.length; j++) {
          expect(decodedChange.delegates[j]).to.equal(
            originalChange.delegates[j],
          );
        }
      }
    }
  }

  // we know the second call is the spending limit policy multi call
  // because we manually build the policy changes.
  const spendingLimitMultiCallData = decodedMultiSend[1]?.data;

  expect(spendingLimitMultiCallData).toBeDefined();

  // decode spending limit policy multi call
  if (spendingLimitMultiCallData) {
    const decodedSpendingLimitPolicyMultiCalls = decodeMultiCallData(
      spendingLimitMultiCallData,
    );

    // for each policy rule decode the proper call
    const decoded = decodeSpendingLimitPolicyChanges(
      decodedSpendingLimitPolicyMultiCalls,
    );

    // check each decoded SpendingLimitPolicyChange against the original
    for (let i = 0; i < decoded.length; i++) {
      const originalChange = spendingLimitPolicyChanges[i];
      if (originalChange === undefined)
        throw new Error("Original change is undefined");

      const decodedChange = decoded[i];
      if (decodedChange === undefined)
        throw new Error("Decoded change is undefined");

      expect(decodedChange.groupId).to.equal(originalChange.groupId);
      expect(decodedChange.type).to.equal(originalChange.type);
      expect(decodedChange.token).to.equal(originalChange.token);

      if (
        decodedChange.type === ADD_SPENDING_LIMITS_POLICY_TAG &&
        originalChange.type === ADD_SPENDING_LIMITS_POLICY_TAG
      ) {
        // check limits one by one
        for (let j = 0; j < decodedChange.limits.length; j++) {
          const originalLimit = originalChange.limits[j];
          if (originalLimit === undefined)
            throw new Error("Original limit is undefined");

          const decodedLimit = decodedChange.limits[j];
          if (decodedLimit === undefined)
            throw new Error("Decoded limit is undefined");

          expect(decodedLimit.valueLimit).to.equal(originalLimit.valueLimit);
          expect(decodedLimit.approvals).to.equal(originalLimit.approvals);
          expect(decodedLimit.timePeriod).to.equal(originalLimit.timePeriod);
        }
      } else if (
        decodedChange.type === ADD_DESTINATIONS_POLICY_TAG &&
        originalChange.type === ADD_DESTINATIONS_POLICY_TAG
      ) {
        // check destinations one by one
        for (let j = 0; j < decodedChange.destinations.length; j++) {
          expect(decodedChange.destinations[j]).to.equal(
            originalChange.destinations[j],
          );
        }
      }
    }
  }
});
