import {
  AutomationCancelled as AutomationCancelledEvent,
  AutomationCreated as AutomationCreatedEvent,
  AutomationExecuted as AutomationExecutedEvent,
  AutomationPaused as AutomationPausedEvent,
  AutomationPending as AutomationPendingEvent,
  AutomationUnpaused as AutomationUnpausedEvent,
  OwnershipTransferred as OwnershipTransferredEvent
} from "../generated/AutomationManager/AutomationManager"
import {
  AutomationCancelled,
  AutomationCreated,
  AutomationExecuted,
  AutomationPaused,
  AutomationPending,
  AutomationUnpaused,
  OwnershipTransferred
} from "../generated/schema"

export function handleAutomationCancelled(
  event: AutomationCancelledEvent
): void {
  let entity = new AutomationCancelled(
    event.transaction.hash.concatI32(event.logIndex.toI32())
  )
  entity.safe = event.params.safe
  entity.taskId = event.params.taskId
  entity.automationNonce = event.params.automationNonce

  entity.blockNumber = event.block.number
  entity.blockTimestamp = event.block.timestamp
  entity.transactionHash = event.transaction.hash

  entity.save()
}

export function handleAutomationCreated(event: AutomationCreatedEvent): void {
  let entity = new AutomationCreated(
    event.transaction.hash.concatI32(event.logIndex.toI32())
  )
  entity.safe = event.params.safe
  entity.taskId = event.params.taskId
  entity.isOnchain = event.params.isOnchain
  entity.offchainFunctionHash = event.params.offchainFunctionHash;
  entity.automationNonce = event.params.automationNonce

  entity.blockNumber = event.block.number
  entity.blockTimestamp = event.block.timestamp
  entity.transactionHash = event.transaction.hash

  entity.save()
}

export function handleAutomationExecuted(event: AutomationExecutedEvent): void {
  let entity = new AutomationExecuted(
    event.transaction.hash.concatI32(event.logIndex.toI32())
  )
  entity.safe = event.params.safe
  entity.taskId = event.params.taskId
  entity.automationNonce = event.params.automationNonce
  entity.transactionIndex = event.params.transactionIndex

  entity.blockNumber = event.block.number
  entity.blockTimestamp = event.block.timestamp
  entity.transactionHash = event.transaction.hash

  entity.save()
}

export function handleAutomationPaused(event: AutomationPausedEvent): void {
  let entity = new AutomationPaused(
    event.transaction.hash.concatI32(event.logIndex.toI32())
  )
  entity.safe = event.params.safe
  entity.taskId = event.params.taskId
  entity.automationNonce = event.params.automationNonce

  entity.blockNumber = event.block.number
  entity.blockTimestamp = event.block.timestamp
  entity.transactionHash = event.transaction.hash

  entity.save()
}

export function handleAutomationPending(event: AutomationPendingEvent): void {
  let entity = new AutomationPending(
    event.transaction.hash.concatI32(event.logIndex.toI32())
  )
  entity.safe = event.params.safe
  entity.taskId = event.params.taskId
  entity.pendingTxHash = event.params.pendingTxHash
  entity.automationNonce = event.params.automationNonce
  entity.transactionIndex = event.params.transactionIndex

  entity.blockNumber = event.block.number
  entity.blockTimestamp = event.block.timestamp
  entity.transactionHash = event.transaction.hash

  entity.save()
}

export function handleAutomationUnpaused(event: AutomationUnpausedEvent): void {
  let entity = new AutomationUnpaused(
    event.transaction.hash.concatI32(event.logIndex.toI32())
  )
  entity.safe = event.params.safe
  entity.taskId = event.params.taskId
  entity.automationNonce = event.params.automationNonce

  entity.blockNumber = event.block.number
  entity.blockTimestamp = event.block.timestamp
  entity.transactionHash = event.transaction.hash

  entity.save()
}

export function handleOwnershipTransferred(
  event: OwnershipTransferredEvent
): void {
  let entity = new OwnershipTransferred(
    event.transaction.hash.concatI32(event.logIndex.toI32())
  )
  entity.previousOwner = event.params.previousOwner
  entity.newOwner = event.params.newOwner

  entity.blockNumber = event.block.number
  entity.blockTimestamp = event.block.timestamp
  entity.transactionHash = event.transaction.hash

  entity.save()
}
