import { newMockEvent } from "matchstick-as"
import { ethereum, Address, Bytes, BigInt } from "@graphprotocol/graph-ts"
import {
  AutomationCancelled,
  AutomationCreated,
  AutomationExecuted,
  AutomationPaused,
  AutomationPending,
  AutomationUnpaused,
  OwnershipTransferred
} from "../generated/AutomationManager/AutomationManager"

export function createAutomationCancelledEvent(
  safe: Address,
  taskId: Bytes,
  automationNonce: BigInt
): AutomationCancelled {
  let automationCancelledEvent = changetype<AutomationCancelled>(newMockEvent())

  automationCancelledEvent.parameters = new Array()

  automationCancelledEvent.parameters.push(
    new ethereum.EventParam("safe", ethereum.Value.fromAddress(safe))
  )
  automationCancelledEvent.parameters.push(
    new ethereum.EventParam("taskId", ethereum.Value.fromFixedBytes(taskId))
  )
  automationCancelledEvent.parameters.push(
    new ethereum.EventParam(
      "automationNonce",
      ethereum.Value.fromUnsignedBigInt(automationNonce)
    )
  )

  return automationCancelledEvent
}

export function createAutomationCreatedEvent(
  safe: Address,
  taskId: Bytes,
  isOnchain: boolean,
  automationNonce: BigInt
): AutomationCreated {
  let automationCreatedEvent = changetype<AutomationCreated>(newMockEvent())

  automationCreatedEvent.parameters = new Array()

  automationCreatedEvent.parameters.push(
    new ethereum.EventParam("safe", ethereum.Value.fromAddress(safe))
  )
  automationCreatedEvent.parameters.push(
    new ethereum.EventParam("taskId", ethereum.Value.fromFixedBytes(taskId))
  )
  automationCreatedEvent.parameters.push(
    new ethereum.EventParam("isOnchain", ethereum.Value.fromBoolean(isOnchain))
  )
  automationCreatedEvent.parameters.push(
    new ethereum.EventParam(
      "automationNonce",
      ethereum.Value.fromUnsignedBigInt(automationNonce)
    )
  )

  return automationCreatedEvent
}

export function createAutomationExecutedEvent(
  safe: Address,
  taskId: Bytes,
  automationNonce: BigInt,
  transactionIndex: BigInt
): AutomationExecuted {
  let automationExecutedEvent = changetype<AutomationExecuted>(newMockEvent())

  automationExecutedEvent.parameters = new Array()

  automationExecutedEvent.parameters.push(
    new ethereum.EventParam("safe", ethereum.Value.fromAddress(safe))
  )
  automationExecutedEvent.parameters.push(
    new ethereum.EventParam("taskId", ethereum.Value.fromFixedBytes(taskId))
  )
  automationExecutedEvent.parameters.push(
    new ethereum.EventParam(
      "automationNonce",
      ethereum.Value.fromUnsignedBigInt(automationNonce)
    )
  )
  automationExecutedEvent.parameters.push(
    new ethereum.EventParam(
      "transactionIndex",
      ethereum.Value.fromUnsignedBigInt(transactionIndex)
    )
  )

  return automationExecutedEvent
}

export function createAutomationPausedEvent(
  safe: Address,
  taskId: Bytes,
  automationNonce: BigInt
): AutomationPaused {
  let automationPausedEvent = changetype<AutomationPaused>(newMockEvent())

  automationPausedEvent.parameters = new Array()

  automationPausedEvent.parameters.push(
    new ethereum.EventParam("safe", ethereum.Value.fromAddress(safe))
  )
  automationPausedEvent.parameters.push(
    new ethereum.EventParam("taskId", ethereum.Value.fromFixedBytes(taskId))
  )
  automationPausedEvent.parameters.push(
    new ethereum.EventParam(
      "automationNonce",
      ethereum.Value.fromUnsignedBigInt(automationNonce)
    )
  )

  return automationPausedEvent
}

export function createAutomationPendingEvent(
  safe: Address,
  taskId: Bytes,
  pendingTxHash: Bytes,
  automationNonce: BigInt,
  transactionIndex: BigInt
): AutomationPending {
  let automationPendingEvent = changetype<AutomationPending>(newMockEvent())

  automationPendingEvent.parameters = new Array()

  automationPendingEvent.parameters.push(
    new ethereum.EventParam("safe", ethereum.Value.fromAddress(safe))
  )
  automationPendingEvent.parameters.push(
    new ethereum.EventParam("taskId", ethereum.Value.fromFixedBytes(taskId))
  )
  automationPendingEvent.parameters.push(
    new ethereum.EventParam(
      "pendingTxHash",
      ethereum.Value.fromFixedBytes(pendingTxHash)
    )
  )
  automationPendingEvent.parameters.push(
    new ethereum.EventParam(
      "automationNonce",
      ethereum.Value.fromUnsignedBigInt(automationNonce)
    )
  )
  automationPendingEvent.parameters.push(
    new ethereum.EventParam(
      "transactionIndex",
      ethereum.Value.fromUnsignedBigInt(transactionIndex)
    )
  )

  return automationPendingEvent
}

export function createAutomationUnpausedEvent(
  safe: Address,
  taskId: Bytes,
  automationNonce: BigInt
): AutomationUnpaused {
  let automationUnpausedEvent = changetype<AutomationUnpaused>(newMockEvent())

  automationUnpausedEvent.parameters = new Array()

  automationUnpausedEvent.parameters.push(
    new ethereum.EventParam("safe", ethereum.Value.fromAddress(safe))
  )
  automationUnpausedEvent.parameters.push(
    new ethereum.EventParam("taskId", ethereum.Value.fromFixedBytes(taskId))
  )
  automationUnpausedEvent.parameters.push(
    new ethereum.EventParam(
      "automationNonce",
      ethereum.Value.fromUnsignedBigInt(automationNonce)
    )
  )

  return automationUnpausedEvent
}

export function createOwnershipTransferredEvent(
  previousOwner: Address,
  newOwner: Address
): OwnershipTransferred {
  let ownershipTransferredEvent = changetype<OwnershipTransferred>(
    newMockEvent()
  )

  ownershipTransferredEvent.parameters = new Array()

  ownershipTransferredEvent.parameters.push(
    new ethereum.EventParam(
      "previousOwner",
      ethereum.Value.fromAddress(previousOwner)
    )
  )
  ownershipTransferredEvent.parameters.push(
    new ethereum.EventParam("newOwner", ethereum.Value.fromAddress(newOwner))
  )

  return ownershipTransferredEvent
}
