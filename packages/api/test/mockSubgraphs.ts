import {
  spendingLimitPolicyInterface,
  allowlistPolicyInterface,
  swapPolicyInterface,
  policyManagerInterface,
} from "@fountain/protocol-sdk/src";
import {
  ADDED_DELEGATE_TO_GROUP_LOGS,
  ADDED_DELEGATE_TO_GROUP_LOGS_BULK,
  REMOVED_DELEGATE_FROM_GROUP_LOGS,
  REMOVED_DELEGATE_FROM_GROUP_LOGS_BULK,
} from "@fountain/protocol-sdk/src/indexing/delegates/docs";
import {
  DESTINATION_ADDED_LOGS,
  DESTINATION_ADDED_LOGS_BULK,
  DESTINATION_REMOVED_LOGS,
  DESTINATION_REMOVED_LOGS_BULK,
} from "@fountain/protocol-sdk/src/indexing/destinations/docs";
import {
  ADDED_GROUP_TO_SAFES,
  REMOVED_GROUP_FROM_SAFES,
} from "@fountain/protocol-sdk/src/indexing/groups/docs";
import {
  ACCESS_LIST_SET_LOGS_WITH_TO_BLOCK,
  ACCESS_LIST_SET_LOGS,
  ACCESS_LIST_SET_LOGS_BULK,
} from "@fountain/protocol-sdk/src/indexing/policies/docs";
import {
  SPENDING_LIMITS_SET_LOGS,
  SPENDING_LIMITS_SET_LOGS_BULK,
} from "@fountain/protocol-sdk/src/indexing/spendingLimits/docs";
import {
  SWAP_LIMITS_SET_LOGS_WITH_TO_BLOCK,
  SWAP_LIMITS_SET_LOGS,
  SWAP_LIMITS_SET_LOGS_BULK,
} from "@fountain/protocol-sdk/src/indexing/swapLimits/docs";
import { DELEGATE_TX_EXECUTION_LOGS } from "@fountain/protocol-sdk/src/policies/transactions/docs";
import * as GraphQlClientFile from "@fountain/protocol-sdk/src/singletons/graphql";
import { AbiCoder } from "ethers";
import { ethers } from "hardhat";
import sinon from "sinon";

const abiCoder = AbiCoder.defaultAbiCoder();

// NOTE: THIS FILE IS DUPLICATED IN SDK AND API. IMPORTING IT IN API FROM SDK BREAKS THE SERVER.
// ADDING CHANGES HERE SHOULD BE SHARED IN THE SDK

/**
 * This function is used to mock out our subgraphs endpoint, and instead use getLogs (hardhat native).
 * This is to be faster to implement (ie just add this to your test and it will test appropriately)
 * and also tests that logs are emitted properly, rather than mocking that tests exist.
 */
export const mockOutSubgraphClient = ({
  policyManagerAddress,
  spendingLimitPolicyAddress,
  allowlistPolicyAddress,
  swapPolicyAddress,
}) => {
  const mockSubgraphs = async (doc, variables) => {
    if (
      [SPENDING_LIMITS_SET_LOGS, SPENDING_LIMITS_SET_LOGS_BULK].includes(doc)
    ) {
      const addedSpendingLimitsTopics =
        spendingLimitPolicyInterface.encodeFilterTopics("SpendingLimitsSet", [
          doc === SPENDING_LIMITS_SET_LOGS_BULK
            ? variables.groupIds
            : variables.groupId,
        ]);

      const addedSpendingLimits = await ethers.provider.getLogs({
        address: spendingLimitPolicyAddress,
        topics: addedSpendingLimitsTopics,
        fromBlock: 0,
      });
      const subgraphLogs = addedSpendingLimits.map((log) => {
        return {
          id: log.transactionHash,
          groupId: abiCoder.decode(["bytes32"], log.topics[1]!)[0],
          token: abiCoder.decode(["address"], log.topics[2]!)[0],
          spendingLimitHash: abiCoder.decode(["bytes32"], log.topics[3]!)[0],
          limits: log.data,
          blockNumber: log.blockNumber,
          transactionIndex: log.transactionIndex,
          transactionHash: log.transactionHash,
        };
      });

      return { spendingLimitsSets: subgraphLogs };
    } else if (
      [DESTINATION_ADDED_LOGS, DESTINATION_ADDED_LOGS_BULK].includes(doc)
    ) {
      const addDestinationTopics =
        spendingLimitPolicyInterface.encodeFilterTopics("DestinationAdded", [
          doc === DESTINATION_ADDED_LOGS_BULK
            ? variables.groupIds
            : variables.groupId,
          doc === DESTINATION_ADDED_LOGS_BULK
            ? variables.tokenAddresses
            : variables.tokenAddress,
        ]);
      const addDestinationLogs = await ethers.provider.getLogs({
        address: spendingLimitPolicyAddress,
        topics: addDestinationTopics,
        fromBlock: 0,
      });
      const subgraphLogs = addDestinationLogs.map((log) => {
        return {
          id: log.transactionHash,
          groupId: abiCoder.decode(["bytes32"], log.topics[1]!)[0],
          token: abiCoder.decode(["address"], log.topics[2]!)[0],
          destination: abiCoder.decode(["address"], log.topics[3]!)[0],
          blockNumber: log.blockNumber,
          transactionIndex: log.transactionIndex,
          transactionHash: log.transactionHash,
        };
      });
      return { destinationAddeds: subgraphLogs };
    } else if (
      [DESTINATION_REMOVED_LOGS, DESTINATION_REMOVED_LOGS_BULK].includes(doc)
    ) {
      const removeDestinationTopics =
        spendingLimitPolicyInterface.encodeFilterTopics("DestinationRemoved", [
          doc === DESTINATION_REMOVED_LOGS_BULK
            ? variables.groupIds
            : variables.groupId,
          doc === DESTINATION_REMOVED_LOGS_BULK
            ? variables.tokenAddresses
            : variables.tokenAddress,
        ]);
      const removeDestinationLogs = await ethers.provider.getLogs({
        address: spendingLimitPolicyAddress,
        topics: removeDestinationTopics,
        fromBlock: 0,
      });
      const subgraphLogs = removeDestinationLogs.map((log) => {
        return {
          id: log.transactionHash,
          groupId: abiCoder.decode(["bytes32"], log.topics[1]!)[0],
          tokenAddress: abiCoder.decode(["address"], log.topics[2]!)[0],
          destination: abiCoder.decode(["address"], log.topics[3]!)[0],
          blockNumber: log.blockNumber,
          transactionIndex: log.transactionIndex,
          transactionHash: log.transactionHash,
        };
      });
      return { destinationRemoveds: subgraphLogs };
    } else if (
      [
        ACCESS_LIST_SET_LOGS_BULK,
        ACCESS_LIST_SET_LOGS_WITH_TO_BLOCK,
        ACCESS_LIST_SET_LOGS,
      ].includes(doc)
    ) {
      const accessListSetTopics = allowlistPolicyInterface.encodeFilterTopics(
        "AccessListSet",
        [
          doc === ACCESS_LIST_SET_LOGS_BULK
            ? variables.groupIds
            : variables.groupId,
        ],
      );

      const accessListSetLogs = await ethers.provider.getLogs({
        address: allowlistPolicyAddress,
        topics: accessListSetTopics,
        fromBlock: 0,
        toBlock: variables.toBlock,
      });
      const subgraphLogs = accessListSetLogs.map((log) => {
        return {
          id: log.transactionHash,
          groupId: abiCoder.decode(["bytes32"], log.topics[1]!)[0],
          target: abiCoder.decode(["address"], log.topics[2]!)[0],
          accesslistHash: abiCoder.decode(["bytes32"], log.topics[3]!)[0],
          functionAccesses: log.data,
          blockNumber: log.blockNumber,
          transactionIndex: log.transactionIndex,
          transactionHash: log.transactionHash,
        };
      });
      return { accessListSets: subgraphLogs };
    } else if (
      [
        SWAP_LIMITS_SET_LOGS_BULK,
        SWAP_LIMITS_SET_LOGS_WITH_TO_BLOCK,
        SWAP_LIMITS_SET_LOGS,
      ].includes(doc)
    ) {
      const swapLimitsSetTopics = swapPolicyInterface.encodeFilterTopics(
        "SwapLimitsSet",
        [
          doc === SWAP_LIMITS_SET_LOGS_BULK
            ? variables.groupIds
            : variables.groupId,
        ],
      );

      const swapLimitsSetLogs = await ethers.provider.getLogs({
        address: swapPolicyAddress,
        topics: swapLimitsSetTopics,
        toBlock: variables.toBlock,
        fromBlock: 0,
      });

      const subgraphLogs = swapLimitsSetLogs.map((log) => {
        return {
          id: log.transactionHash,
          groupId: abiCoder.decode(["bytes32"], log.topics[1]!)[0],
          inputToken: abiCoder.decode(["address"], log.topics[2]!)[0],
          limitHash: abiCoder.decode(["bytes32"], log.topics[3]!)[0],
          limits: log.data,
          blockNumber: log.blockNumber,
          transactionIndex: log.transactionIndex,
          transactionHash: log.transactionHash,
        };
      });

      return { swapLimitsSets: subgraphLogs };
    } else if (
      [
        REMOVED_DELEGATE_FROM_GROUP_LOGS,
        REMOVED_DELEGATE_FROM_GROUP_LOGS_BULK,
      ].includes(doc)
    ) {
      const removeDelegateTopics = policyManagerInterface.encodeFilterTopics(
        "RemovedDelegateFromGroup",
        [
          doc === REMOVED_DELEGATE_FROM_GROUP_LOGS
            ? variables.groupId
            : variables.groupIds,
        ],
      );

      const removeDelegateLogs = await ethers.provider.getLogs({
        address: policyManagerAddress,
        topics: removeDelegateTopics,
        fromBlock: 0,
      });
      const subgraphLogs = removeDelegateLogs.map((log) => {
        return {
          id: log.transactionHash,
          groupId: abiCoder.decode(["bytes32"], log.topics[1]!)[0],
          delegate: abiCoder.decode(["address"], log.topics[2]!)[0],
          blockNumber: log.blockNumber,
          transactionIndex: log.transactionIndex,
          transactionHash: log.transactionHash,
        };
      });
      return { removedDelegateFromGroups: subgraphLogs };
    } else if (doc === DELEGATE_TX_EXECUTION_LOGS) {
      const executionSuccessTopics = policyManagerInterface.encodeFilterTopics(
        "DelegateTxExecutionSuccess",
        [variables.safeAddress, null, variables.delegateTxHash],
      );
      const executionSuccessLogs = await ethers.provider.getLogs({
        address: policyManagerAddress,
        topics: executionSuccessTopics,
        fromBlock: 0,
      });

      if (executionSuccessLogs[0]) {
        const log = executionSuccessLogs[0];
        const block = await log.getBlock();
        return {
          delegateTxExecutionSuccesses: executionSuccessLogs.map((log) => ({
            ...log,
            blockTimestamp: block.timestamp,
          })),
        };
      }

      const executionFailureTopics = policyManagerInterface.encodeFilterTopics(
        "DelegateTxExecutionFailure",
        [variables.safeAddress, null, variables.delegateTxHash],
      );

      const executionFailureLogs = await ethers.provider.getLogs({
        address: policyManagerAddress,
        topics: executionFailureTopics,
        fromBlock: 0,
      });

      if (executionFailureLogs[0]) {
        const log = executionFailureLogs[0];
        const block = await log.getBlock();
        return {
          delegateTxExecutionFailures: executionFailureLogs.map((log) => ({
            ...log,
            blockTimestamp: block.timestamp,
          })),
        };
      }
      return {
        delegateTxExecutionSuccesses: [],
        delegateTxExecutionFailures: [],
      };
    } else if (
      [
        ADDED_DELEGATE_TO_GROUP_LOGS,
        ADDED_DELEGATE_TO_GROUP_LOGS_BULK,
      ].includes(doc)
    ) {
      const addDelegateTopics = policyManagerInterface.encodeFilterTopics(
        "AddedDelegateToGroup",
        [
          doc === ADDED_DELEGATE_TO_GROUP_LOGS
            ? variables.groupId
            : variables.groupIds,
        ],
      );
      const addDelegateLogs = await ethers.provider.getLogs({
        address: policyManagerAddress,
        topics: addDelegateTopics,
        fromBlock: 0,
      });

      const subgraphLogs = addDelegateLogs.map((log) => {
        return {
          id: log.transactionHash,
          groupId: abiCoder.decode(["bytes32"], log.topics[1]!)[0],
          delegate: abiCoder.decode(["address"], log.topics[2]!)[0],
          blockNumber: log.blockNumber,
          transactionIndex: log.transactionIndex,
          transactionHash: log.transactionHash,
        };
      });
      return { addedDelegateToGroups: subgraphLogs };
    } else if (doc === ADDED_GROUP_TO_SAFES) {
      const addGroupToSafeTopics = policyManagerInterface.encodeFilterTopics(
        "AddedGroupToSafe",
        [null, variables.safeAddress],
      );

      const addGroupLogs = await ethers.provider.getLogs({
        address: policyManagerAddress,
        topics: addGroupToSafeTopics,
        fromBlock: 0,
      });

      const addedGroupToSafes = addGroupLogs.map((log) => ({
        ...log,
        groupId: log.topics[1],
      }));

      return {
        addedGroupToSafes,
      };
    } else if (doc === REMOVED_GROUP_FROM_SAFES) {
      const removeGroupFromSafeTopics =
        policyManagerInterface.encodeFilterTopics("RemovedGroupFromSafe", [
          null,
          variables.safeAddress,
        ]);

      const removeGroupLogs = await ethers.provider.getLogs({
        address: policyManagerAddress,
        topics: removeGroupFromSafeTopics,
        fromBlock: 0,
      });

      const removedGroupFromSafes = removeGroupLogs.map((log) => ({
        ...log,
        groupId: log.topics[1],
      }));

      return { removedGroupFromSafes };
    }
    throw new Error("Unknown query");
  };

  const sinonStub = sinon.stub(GraphQlClientFile, "getGraphQlClient");
  sinonStub.returns({
    request: mockSubgraphs,
  });
  return sinonStub;
};
