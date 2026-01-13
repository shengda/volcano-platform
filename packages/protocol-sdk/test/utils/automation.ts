import {
  AutomationStatus,
  AutomationStruct,
  getContractAddress,
  getProvider,
  Tx,
} from "../../src";
import { AbiCoder, Log, LogDescription, ethers } from "ethers";
import { automationManagerInterface } from "./deploy";
import { ChainId } from "../../src/types/ChainId";
import { Address } from "../../src/types/Address";

const defaultAbiCoder = AbiCoder.defaultAbiCoder();

export const getAutomationHash = (
  safeAddress: string,
  automationNonce: bigint,
  tx: Tx,
): string => {
  const encoded = defaultAbiCoder.encode(
    ["address", "uint256", "tuple(address, bytes, uint256, uint8)"],
    [safeAddress, automationNonce, [tx.to, tx.data, tx.value, tx.operation]],
  );
  return ethers.keccak256(encoded);
};

export const encodeResolverArgs = (
  resolverAddress: string,
  resolverData: string,
): string => {
  const encoded = defaultAbiCoder.encode(
    ["address", "bytes"],
    [resolverAddress, resolverData],
  );
  return encoded;
};

function decodeAutomationNonce(log: Log): bigint {
  const logDescription: LogDescription | null =
    automationManagerInterface.parseLog({
      topics: Array.from(log.topics),
      data: log.data,
    });
  if (!logDescription) {
    throw new Error("Failed to parse log");
  }

  return logDescription.args[3];
}

export const getAllAutomations = async (
  chainId: ChainId,
): Promise<AutomationStruct[]> => {
  const provider = getProvider(chainId);
  if (!provider) {
    throw new Error("Provider not found");
  }

  const automationManagerAddress = getContractAddress(
    chainId,
    "automationManager",
  );
  const automationMap: { [key: string]: AutomationStruct } = {};

  // Reads all AutomationCreated logs to construct the map
  const createAutomationTopic = automationManagerInterface.encodeFilterTopics(
    "AutomationCreated",
    [],
  );
  const createAutomationLogs = await provider.getLogs({
    address: automationManagerAddress,
    topics: createAutomationTopic,
    fromBlock: 0,
  });
  for (const log of createAutomationLogs) {
    if (!log) continue;
    const { topics, blockNumber, index } = log;
    const automationNonce: bigint = decodeAutomationNonce(log);
    const safeAddress: Address = Address.ofStringOrThrow(
      defaultAbiCoder.decode(["address"], topics[1]!)[0],
    );
    const taskId: string = defaultAbiCoder.decode(["bytes32"], topics[2]!)[0];
    automationMap[taskId] = {
      safeAddress,
      automationNonce,
      taskId,
      status: AutomationStatus.ACTIVE,
      latestBlock: blockNumber,
      latestIndex: index,
    };
  }

  // Reads all other logs to get the latest status.
  const cancelAutomationTopic = automationManagerInterface.encodeFilterTopics(
    "AutomationCancelled",
    [],
  );
  const cancelAutomationLogs = await provider.getLogs({
    address: automationManagerAddress,
    topics: cancelAutomationTopic,
    fromBlock: 0,
  });
  for (const log of cancelAutomationLogs) {
    if (!log) continue;
    const { topics, blockNumber, index } = log;
    const taskId: string = defaultAbiCoder.decode(["bytes32"], topics[2]!)[0];
    const automation = automationMap[taskId]!;
    if (
      automation.latestBlock < blockNumber ||
      (automation.latestBlock === blockNumber && automation.latestIndex < index)
    ) {
      automationMap[taskId] = {
        ...automation,
        status: AutomationStatus.CANCELLED,
        latestBlock: blockNumber,
        latestIndex: index,
      };
    }
  }

  const pauseAutomationTopic = automationManagerInterface.encodeFilterTopics(
    "AutomationPaused",
    [],
  );
  const pauseAutomationLogs = await provider.getLogs({
    address: automationManagerAddress,
    topics: pauseAutomationTopic,
    fromBlock: 0,
  });
  for (const log of pauseAutomationLogs) {
    if (!log) continue;
    const { topics, blockNumber, index } = log;
    const taskId: string = defaultAbiCoder.decode(["bytes32"], topics[2]!)[0];
    const automation = automationMap[taskId]!;
    if (
      automation.latestBlock < blockNumber ||
      (automation.latestBlock === blockNumber && automation.latestIndex < index)
    ) {
      automationMap[taskId] = {
        ...automation,
        status: AutomationStatus.PAUSED,
        latestBlock: blockNumber,
        latestIndex: index,
      };
    }
  }

  const unpauseAutomationTopic = automationManagerInterface.encodeFilterTopics(
    "AutomationUnpaused",
    [],
  );
  const unpauseAutomationLogs = await provider.getLogs({
    address: automationManagerAddress,
    topics: unpauseAutomationTopic,
    fromBlock: 0,
  });
  for (const log of unpauseAutomationLogs) {
    if (!log) continue;
    const { topics, blockNumber, index } = log;
    const taskId: string = defaultAbiCoder.decode(["bytes32"], topics[2]!)[0];
    const automation = automationMap[taskId]!;
    if (
      automation.latestBlock < blockNumber ||
      (automation.latestBlock === blockNumber && automation.latestIndex < index)
    ) {
      automationMap[taskId] = {
        ...automation,
        status: AutomationStatus.ACTIVE,
        latestBlock: blockNumber,
        latestIndex: index,
      };
    }
  }

  return Object.values(automationMap);
};
