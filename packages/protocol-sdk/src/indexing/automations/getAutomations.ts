import { Address } from "../../types/Address";
import { ChainId } from "../../types/ChainId";
import { getContractAddress, getProviderOrThrow } from "../..";

import { getGraphQlClient } from "../../singletons/graphql";
import {
  AUTOMATION_CANCELLED_LOGS_ALL,
  AUTOMATION_CANCELLED_LOGS_BOTH,
  AUTOMATION_CANCELLED_LOGS_SAFE,
  AUTOMATION_CANCELLED_LOGS_TASKID,
  AUTOMATION_CREATEDS_LOGS_BOTH,
  AUTOMATION_CREATEDS_LOGS_ONCHAIN,
  AUTOMATION_CREATEDS_LOGS_SAFE,
  AUTOMATION_CREATEDS_LOGS_SAFE_BULK,
  AUTOMATION_CREATEDS_LOGS_TASKID,
  AUTOMATION_EXECUTED_LOGS_BOTH,
  AUTOMATION_EXECUTED_LOGS_BULK,
  AUTOMATION_EXECUTED_LOGS_SAFE,
  AUTOMATION_EXECUTED_LOGS_TASKID,
  AUTOMATION_PAUSEDS_LOGS_BOTH,
  AUTOMATION_PAUSEDS_LOGS_SAFE,
  AUTOMATION_PAUSEDS_LOGS_TASKID,
  AUTOMATION_PENDING_LOGS_BOTH,
  AUTOMATION_PENDING_LOGS_SAFE,
  AUTOMATION_PENDING_LOGS_TASKID,
  AUTOMATION_UNPAUSEDS_LOGS_BOTH,
  AUTOMATION_UNPAUSEDS_LOGS_SAFE,
  AUTOMATION_UNPAUSEDS_LOGS_TASKID,
} from "./docs";
import {
  AutomationCreatedEvent,
  AutomationExecutedEvent,
  AutomationCancelledEvent,
  AutomationPendingEvent,
  AutomationPausedEvent,
  AutomationUnpausedEvent,
  AutomationEvent,
  AutomationEventEnriched,
} from "./types";

import { AutomationManager__factory } from "@fountain/solidity";

// although this util doesnt do much it helps solve all sorts of problems type related with these events
const subgraphAutomationsMapper = ({
  chainId,
  log,
  automationManagerAddress,
}: {
  chainId: number;
  log: AutomationEvent;
  automationManagerAddress: Address;
}): AutomationEventEnriched => {
  const formattedLog = {
    ...log,
    chainId,
    address: automationManagerAddress,
  };
  return formattedLog;
};

export enum AutomationStatus {
  ACTIVE,
  PAUSED,
  CANCELLED,
}

export type AutomationStruct = {
  safeAddress: Address;
  automationNonce: bigint;
  taskId: string;
  status: AutomationStatus;
  latestBlock: number;
  latestIndex: number;
};

type Props = {
  automationManagerAddress: `0x${string}`;
  safeAddress: `0x${string}`;
  automationNonce: bigint;
  chainId: ChainId;
};
export const getAutomationStruct = async (props: Props) => {
  const automationManager = AutomationManager__factory.connect(
    props.automationManagerAddress,
    getProviderOrThrow(props.chainId),
  );
  return await automationManager.automations(
    props.safeAddress,
    props.automationNonce,
  );
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const formatCreatedLogs = (returnedLogs: any, chainId) => {
  const automationCreateds =
    returnedLogs.automationCreateds as AutomationCreatedEvent[];

  const automationManagerAddress = getContractAddress(
    chainId,
    "automationManager",
  );

  const formattedLogs: (AutomationEventEnriched & {
    eventName: "AutomationCreated";
  })[] = automationCreateds.map((log) => ({
    ...log,
    eventName: "AutomationCreated" as const,
    chainId,
    address: automationManagerAddress,
  }));

  return formattedLogs;
};

export const getAutomationCreatedLogsOnchain = async ({
  chainId,
  isOnchain,
}: {
  chainId: number;
  isOnchain?: boolean;
}) => {
  const _chainId: ChainId = ChainId.ofIntOrThrow(BigInt(chainId));
  const client = getGraphQlClient(_chainId);

  const returnedLogs = await client.request(AUTOMATION_CREATEDS_LOGS_ONCHAIN, {
    isOnchain,
  });

  return formatCreatedLogs(returnedLogs, chainId);
};
export const getAutomationCreatedLogs = async ({
  chainId,
  safeAddress,
  taskId,
}: {
  chainId: number;
  safeAddress?: `0x${string}`;
  taskId?: `0x${string}`;
}) => {
  const _chainId: ChainId = ChainId.ofIntOrThrow(BigInt(chainId));
  const client = getGraphQlClient(_chainId);
  let query;
  if (taskId && safeAddress) {
    query = AUTOMATION_CREATEDS_LOGS_BOTH;
  } else if (taskId) {
    query = AUTOMATION_CREATEDS_LOGS_TASKID;
  } else if (safeAddress) {
    query = AUTOMATION_CREATEDS_LOGS_SAFE;
  } else {
    throw new Error("At least one of taskId or safeAddress must be provided");
  }
  const returnedLogs = await client.request(query, {
    taskId,
    safeAddress,
  });
  return formatCreatedLogs(returnedLogs, chainId);
};

/**
 * Use this one when you want to fetch automations for multiple safe addresses at once.
 * Will reduce number of calls relative to `getAutomationCreatedLogs`.
 * @param chainId Chain that you want to fetch the created automations for
 * @param safeAddresses addresses which the automations pertain to
 */
export const getAutomationCreatedLogsBulk = async ({
  chainId,
  safeAddresses,
}: {
  chainId: ChainId;
  safeAddresses?: `0x${string}`[];
}) => {
  const client = getGraphQlClient(chainId);

  const returnedLogs = await client.request(
    AUTOMATION_CREATEDS_LOGS_SAFE_BULK,
    {
      safeAddress: safeAddresses,
    },
  );

  return formatCreatedLogs(returnedLogs, chainId);
};

export const getAutomationExecutedLogs = async ({
  chainId,
  safeAddress,
  taskId,
}: {
  chainId: number;
  safeAddress?: `0x${string}`;
  taskId?: `0x${string}`;
}) => {
  const _chainId: ChainId = ChainId.ofIntOrThrow(BigInt(chainId));
  const client = getGraphQlClient(_chainId);
  let query;
  if (taskId && safeAddress) {
    query = AUTOMATION_EXECUTED_LOGS_BOTH;
  } else if (taskId) {
    query = AUTOMATION_EXECUTED_LOGS_TASKID;
  } else if (safeAddress) {
    query = AUTOMATION_EXECUTED_LOGS_SAFE;
  } else {
    throw new Error("At least one of taskId or safeAddress must be provided");
  }
  const returnedLogs = await client.request(query, {
    taskId,
    safeAddress,
  });

  const automationExecuteds =
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (returnedLogs as unknown as any)
      ?.automationExecuteds as AutomationExecutedEvent[];

  const automationManagerAddress = getContractAddress(
    chainId,
    "automationManager",
  );

  const formattedLogs = automationExecuteds.map(
    (
      log,
    ): AutomationEventEnriched & {
      eventName: "AutomationExecuted";
    } => ({
      ...log,
      eventName: "AutomationExecuted",
      chainId,
      address: automationManagerAddress,
    }),
  );

  return formattedLogs;
};

export const getAutomationExecutedLogsBulk = async ({
  chainId,
  safeAddresses,
}: {
  chainId: number;
  safeAddresses?: `0x${string}`[];
}) => {
  const _chainId: ChainId = ChainId.ofIntOrThrow(BigInt(chainId));
  const client = getGraphQlClient(_chainId);

  const returnedLogs = await client.request(AUTOMATION_EXECUTED_LOGS_BULK, {
    safeAddresses,
  });

  const automationExecuteds =
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (returnedLogs as unknown as any)
      ?.automationExecuteds as AutomationExecutedEvent[];

  const automationManagerAddress = getContractAddress(
    chainId,
    "automationManager",
  );

  const formattedLogs = automationExecuteds.map(
    (
      log,
    ): AutomationEventEnriched & {
      eventName: "AutomationExecuted";
    } => ({
      ...log,
      eventName: "AutomationExecuted",
      chainId,
      address: automationManagerAddress,
    }),
  );

  return formattedLogs;
};

export const getAutomationPausedLogs = async ({
  chainId,
  safeAddress,
  taskId,
}: {
  chainId: number;
  safeAddress?: `0x${string}`;
  taskId?: `0x${string}`;
}) => {
  const _chainId: ChainId = ChainId.ofIntOrThrow(BigInt(chainId));
  const client = getGraphQlClient(_chainId);
  let query;
  if (taskId && safeAddress) {
    query = AUTOMATION_PAUSEDS_LOGS_BOTH;
  } else if (taskId) {
    query = AUTOMATION_PAUSEDS_LOGS_TASKID;
  } else if (safeAddress) {
    query = AUTOMATION_PAUSEDS_LOGS_SAFE;
  } else {
    throw new Error("At least one of taskId or safeAddress must be provided");
  }
  const returnedLogs = await client.request(query, {
    taskId,
    safeAddress,
  });

  const automationPauseds =
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (returnedLogs as unknown as any)
      ?.automationPauseds as AutomationPausedEvent[];

  const automationManagerAddress = getContractAddress(
    chainId,
    "automationManager",
  );

  const formattedLogs = automationPauseds.map((log) =>
    subgraphAutomationsMapper({
      chainId,
      log: { ...log, eventName: "AutomationPaused" },
      automationManagerAddress,
    }),
  );

  return formattedLogs;
};

export const getAutomationUnpausedLogs = async ({
  chainId,
  safeAddress,
  taskId,
}: {
  chainId: number;
  safeAddress?: `0x${string}`;
  taskId?: `0x${string}`;
}) => {
  const _chainId: ChainId = ChainId.ofIntOrThrow(BigInt(chainId));
  const client = getGraphQlClient(_chainId);

  let query;
  if (taskId && safeAddress) {
    query = AUTOMATION_UNPAUSEDS_LOGS_BOTH;
  } else if (taskId) {
    query = AUTOMATION_UNPAUSEDS_LOGS_TASKID;
  } else if (safeAddress) {
    query = AUTOMATION_UNPAUSEDS_LOGS_SAFE;
  } else {
    throw new Error("At least one of taskId or safeAddress must be provided");
  }
  const returnedLogs = await client.request(query, {
    taskId,
    safeAddress,
  });

  const automationUnpauseds =
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (returnedLogs as unknown as any)
      ?.automationUnpauseds as AutomationUnpausedEvent[];

  const automationManagerAddress = getContractAddress(
    chainId,
    "automationManager",
  );

  const formattedLogs = automationUnpauseds.map((log) =>
    subgraphAutomationsMapper({
      chainId,
      log: { ...log, eventName: "AutomationUnpaused" },
      automationManagerAddress,
    }),
  );

  return formattedLogs;
};

export const getAutomationPendingLogs = async ({
  chainId,
  safeAddress,
  taskId,
}: {
  chainId: number;
  safeAddress?: `0x${string}`;
  taskId?: `0x${string}`;
}) => {
  const _chainId: ChainId = ChainId.ofIntOrThrow(BigInt(chainId));
  const client = getGraphQlClient(_chainId);

  let query;
  if (taskId && safeAddress) {
    query = AUTOMATION_PENDING_LOGS_BOTH;
  } else if (taskId) {
    query = AUTOMATION_PENDING_LOGS_TASKID;
  } else if (safeAddress) {
    query = AUTOMATION_PENDING_LOGS_SAFE;
  } else {
    throw new Error("At least one of taskId or safeAddress must be provided");
  }
  const returnedLogs = await client.request(query, {
    taskId,
    safeAddress,
  });

  const automationPendings =
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (returnedLogs as unknown as any)
      ?.automationPendings as AutomationPendingEvent[];

  const automationManagerAddress = getContractAddress(
    chainId,
    "automationManager",
  );

  const formattedLogs = automationPendings.map((log) =>
    subgraphAutomationsMapper({
      chainId,
      log: { ...log, eventName: "AutomationPending" },
      automationManagerAddress,
    }),
  );

  return formattedLogs;
};

export const getAutomationCancelledLogs = async ({
  chainId,
  safeAddress,
  taskIds,
}: {
  chainId: number;
  safeAddress?: `0x${string}`;
  taskIds?: `0x${string}`[];
}) => {
  const _chainId: ChainId = ChainId.ofIntOrThrow(BigInt(chainId));
  const client = getGraphQlClient(_chainId);

  let query;
  if (taskIds && safeAddress) {
    query = AUTOMATION_CANCELLED_LOGS_BOTH;
  } else if (taskIds) {
    query = AUTOMATION_CANCELLED_LOGS_TASKID;
  } else if (safeAddress) {
    query = AUTOMATION_CANCELLED_LOGS_SAFE;
  } else {
    query = AUTOMATION_CANCELLED_LOGS_ALL;
  }
  const returnedLogs = await client.request(query, {
    taskIds,
    safeAddress,
  });

  const automationCancelleds =
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (returnedLogs as unknown as any)
      ?.automationCancelleds as AutomationCancelledEvent[];

  const automationManagerAddress = getContractAddress(
    chainId,
    "automationManager",
  );

  const formattedLogs = automationCancelleds.map((log) =>
    subgraphAutomationsMapper({
      chainId,
      log: { ...log, eventName: "AutomationCancelled" },
      automationManagerAddress,
    }),
  );

  return formattedLogs;
};
