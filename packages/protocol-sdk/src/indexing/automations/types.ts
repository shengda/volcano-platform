import { Address } from "../../../src/types/Address";
import { TransactionHash } from "../../../src/types/TransactionHash";

type RootAutomationEvent = {
  id: string;
  safe: Address;
  taskId: TransactionHash;
  automationNonce: bigint;
  blockNumber: bigint;
  blockTimestamp: bigint;
  transactionHash: TransactionHash;
};

export type AutomationCreatedEvent = RootAutomationEvent & {
  isOnchain: boolean;
  eventName: "AutomationCreated";
};

export type AutomationExecutedEvent = RootAutomationEvent & {
  transactionIndex: string;
  eventName: "AutomationExecuted";
};

export type AutomationPausedEvent = RootAutomationEvent & {
  eventName: "AutomationPaused";
};

export type AutomationUnpausedEvent = RootAutomationEvent & {
  eventName: "AutomationUnpaused";
};

export type AutomationCancelledEvent = RootAutomationEvent & {
  eventName: "AutomationCancelled";
};

export type AutomationPendingEvent = RootAutomationEvent & {
  transactionIndex: string;
  pendingTxHash: TransactionHash;
  eventName: "AutomationPending";
};

export type AutomationEvent =
  | AutomationCreatedEvent
  | AutomationExecutedEvent
  | AutomationPausedEvent
  | AutomationUnpausedEvent
  | AutomationCancelledEvent
  | AutomationPendingEvent;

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

export type AutomationEventName = AutomationEvent["eventName"];

export type AutomationEventEnriched = AutomationEvent & {
  chainId: number;
  eventName: AutomationEventName;
  address: Address;
};
