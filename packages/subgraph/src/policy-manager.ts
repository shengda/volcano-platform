import {
  AddedDelegateToGroup as AddedDelegateToGroupEvent,
  AddedGroupToSafe as AddedGroupToSafeEvent,
  DelegateTxExecutionFailure as DelegateTxExecutionFailureEvent,
  DelegateTxExecutionSuccess as DelegateTxExecutionSuccessEvent,
  EditorDelegateAdded as EditorDelegateAddedEvent,
  EditorDelegateRemoved as EditorDelegateRemovedEvent,
  EditorSet as EditorSetEvent,
  GroupPolicyAccessSet as GroupPolicyAccessSetEvent,
  RemovedDelegateFromGroup as RemovedDelegateFromGroupEvent,
  RemovedGroupFromSafe as RemovedGroupFromSafeEvent,
} from "../generated/PolicyManager/PolicyManager"
import {
  AddedDelegateToGroup,
  AddedGroupToSafe,
  DelegateTxExecutionFailure,
  DelegateTxExecutionSuccess,
  EditorDelegateAdded,
  EditorDelegateRemoved,
  EditorSet,
  GroupPolicyAccessSet,
  RemovedDelegateFromGroup,
  RemovedGroupFromSafe,
} from "../generated/schema"

export function handleAddedDelegateToGroup(
  event: AddedDelegateToGroupEvent,
): void {
  let entity = new AddedDelegateToGroup(
    event.transaction.hash.concatI32(event.logIndex.toI32()),
  )
  entity.groupId = event.params.groupId
  entity.delegate = event.params.delegate

  entity.blockNumber = event.block.number
  entity.blockTimestamp = event.block.timestamp
  entity.transactionHash = event.transaction.hash

  entity.save()
}

export function handleAddedGroupToSafe(event: AddedGroupToSafeEvent): void {
  let entity = new AddedGroupToSafe(
    event.transaction.hash.concatI32(event.logIndex.toI32()),
  )
  entity.groupId = event.params.groupId
  entity.safe = event.params.safe

  entity.blockNumber = event.block.number
  entity.blockTimestamp = event.block.timestamp
  entity.transactionHash = event.transaction.hash

  entity.save()
}

export function handleDelegateTxExecutionFailure(
  event: DelegateTxExecutionFailureEvent,
): void {
  let entity = new DelegateTxExecutionFailure(
    event.transaction.hash.concatI32(event.logIndex.toI32()),
  )
  entity.safe = event.params.safe
  entity.delegate = event.params.delegate
  entity.delegateTxHash = event.params.delegateTxHash

  entity.blockNumber = event.block.number
  entity.blockTimestamp = event.block.timestamp
  entity.transactionHash = event.transaction.hash

  entity.save()
}

export function handleDelegateTxExecutionSuccess(
  event: DelegateTxExecutionSuccessEvent,
): void {
  let entity = new DelegateTxExecutionSuccess(
    event.transaction.hash.concatI32(event.logIndex.toI32()),
  )
  entity.safe = event.params.safe
  entity.delegate = event.params.delegate
  entity.delegateTxHash = event.params.delegateTxHash

  entity.blockNumber = event.block.number
  entity.blockTimestamp = event.block.timestamp
  entity.transactionHash = event.transaction.hash

  entity.save()
}

export function handleEditorDelegateAdded(
  event: EditorDelegateAddedEvent,
): void {
  let entity = new EditorDelegateAdded(
    event.transaction.hash.concatI32(event.logIndex.toI32()),
  )
  entity.safe = event.params.safe
  entity.editor = event.params.editor

  entity.blockNumber = event.block.number
  entity.blockTimestamp = event.block.timestamp
  entity.transactionHash = event.transaction.hash

  entity.save()
}

export function handleEditorDelegateRemoved(
  event: EditorDelegateRemovedEvent,
): void {
  let entity = new EditorDelegateRemoved(
    event.transaction.hash.concatI32(event.logIndex.toI32()),
  )
  entity.safe = event.params.safe
  entity.editor = event.params.editor

  entity.blockNumber = event.block.number
  entity.blockTimestamp = event.block.timestamp
  entity.transactionHash = event.transaction.hash

  entity.save()
}

export function handleEditorSet(event: EditorSetEvent): void {
  let entity = new EditorSet(
    event.transaction.hash.concatI32(event.logIndex.toI32()),
  )
  entity.groupId = event.params.groupId
  entity.editor = event.params.editor

  entity.blockNumber = event.block.number
  entity.blockTimestamp = event.block.timestamp
  entity.transactionHash = event.transaction.hash

  entity.save()
}

export function handleGroupPolicyAccessSet(
  event: GroupPolicyAccessSetEvent,
): void {
  let entity = new GroupPolicyAccessSet(
    event.transaction.hash.concatI32(event.logIndex.toI32()),
  )
  entity.groupId = event.params.groupId
  entity.policyAccessHash = event.params.policyAccessHash
  // entity.policies = event.params.policies

  entity.blockNumber = event.block.number
  entity.blockTimestamp = event.block.timestamp
  entity.transactionHash = event.transaction.hash

  entity.save()
}

export function handleRemovedDelegateFromGroup(
  event: RemovedDelegateFromGroupEvent,
): void {
  let entity = new RemovedDelegateFromGroup(
    event.transaction.hash.concatI32(event.logIndex.toI32()),
  )
  entity.groupId = event.params.groupId
  entity.delegate = event.params.delegate

  entity.blockNumber = event.block.number
  entity.blockTimestamp = event.block.timestamp
  entity.transactionHash = event.transaction.hash

  entity.save()
}

export function handleRemovedGroupFromSafe(
  event: RemovedGroupFromSafeEvent,
): void {
  let entity = new RemovedGroupFromSafe(
    event.transaction.hash.concatI32(event.logIndex.toI32()),
  )
  entity.groupId = event.params.groupId
  entity.safe = event.params.safe

  entity.blockNumber = event.block.number
  entity.blockTimestamp = event.block.timestamp
  entity.transactionHash = event.transaction.hash

  entity.save()
}
