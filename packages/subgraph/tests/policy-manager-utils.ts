import { newMockEvent } from "matchstick-as"
import { ethereum, Bytes, Address } from "@graphprotocol/graph-ts"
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
  RemovedGroupFromSafe
} from "../generated/PolicyManager/PolicyManager"

export function createAddedDelegateToGroupEvent(
  groupId: Bytes,
  delegate: Address
): AddedDelegateToGroup {
  let addedDelegateToGroupEvent = changetype<AddedDelegateToGroup>(
    newMockEvent()
  )

  addedDelegateToGroupEvent.parameters = new Array()

  addedDelegateToGroupEvent.parameters.push(
    new ethereum.EventParam("groupId", ethereum.Value.fromFixedBytes(groupId))
  )
  addedDelegateToGroupEvent.parameters.push(
    new ethereum.EventParam("delegate", ethereum.Value.fromAddress(delegate))
  )

  return addedDelegateToGroupEvent
}

export function createAddedGroupToSafeEvent(
  groupId: Bytes,
  safe: Address
): AddedGroupToSafe {
  let addedGroupToSafeEvent = changetype<AddedGroupToSafe>(newMockEvent())

  addedGroupToSafeEvent.parameters = new Array()

  addedGroupToSafeEvent.parameters.push(
    new ethereum.EventParam("groupId", ethereum.Value.fromFixedBytes(groupId))
  )
  addedGroupToSafeEvent.parameters.push(
    new ethereum.EventParam("safe", ethereum.Value.fromAddress(safe))
  )

  return addedGroupToSafeEvent
}

export function createDelegateTxExecutionFailureEvent(
  safe: Address,
  delegate: Address,
  delegateTxHash: Bytes
): DelegateTxExecutionFailure {
  let delegateTxExecutionFailureEvent = changetype<DelegateTxExecutionFailure>(
    newMockEvent()
  )

  delegateTxExecutionFailureEvent.parameters = new Array()

  delegateTxExecutionFailureEvent.parameters.push(
    new ethereum.EventParam("safe", ethereum.Value.fromAddress(safe))
  )
  delegateTxExecutionFailureEvent.parameters.push(
    new ethereum.EventParam("delegate", ethereum.Value.fromAddress(delegate))
  )
  delegateTxExecutionFailureEvent.parameters.push(
    new ethereum.EventParam(
      "delegateTxHash",
      ethereum.Value.fromFixedBytes(delegateTxHash)
    )
  )

  return delegateTxExecutionFailureEvent
}

export function createDelegateTxExecutionSuccessEvent(
  safe: Address,
  delegate: Address,
  delegateTxHash: Bytes
): DelegateTxExecutionSuccess {
  let delegateTxExecutionSuccessEvent = changetype<DelegateTxExecutionSuccess>(
    newMockEvent()
  )

  delegateTxExecutionSuccessEvent.parameters = new Array()

  delegateTxExecutionSuccessEvent.parameters.push(
    new ethereum.EventParam("safe", ethereum.Value.fromAddress(safe))
  )
  delegateTxExecutionSuccessEvent.parameters.push(
    new ethereum.EventParam("delegate", ethereum.Value.fromAddress(delegate))
  )
  delegateTxExecutionSuccessEvent.parameters.push(
    new ethereum.EventParam(
      "delegateTxHash",
      ethereum.Value.fromFixedBytes(delegateTxHash)
    )
  )

  return delegateTxExecutionSuccessEvent
}

export function createEditorDelegateAddedEvent(
  safe: Address,
  editor: Address
): EditorDelegateAdded {
  let editorDelegateAddedEvent = changetype<EditorDelegateAdded>(newMockEvent())

  editorDelegateAddedEvent.parameters = new Array()

  editorDelegateAddedEvent.parameters.push(
    new ethereum.EventParam("safe", ethereum.Value.fromAddress(safe))
  )
  editorDelegateAddedEvent.parameters.push(
    new ethereum.EventParam("editor", ethereum.Value.fromAddress(editor))
  )

  return editorDelegateAddedEvent
}

export function createEditorDelegateRemovedEvent(
  safe: Address,
  editor: Address
): EditorDelegateRemoved {
  let editorDelegateRemovedEvent = changetype<EditorDelegateRemoved>(
    newMockEvent()
  )

  editorDelegateRemovedEvent.parameters = new Array()

  editorDelegateRemovedEvent.parameters.push(
    new ethereum.EventParam("safe", ethereum.Value.fromAddress(safe))
  )
  editorDelegateRemovedEvent.parameters.push(
    new ethereum.EventParam("editor", ethereum.Value.fromAddress(editor))
  )

  return editorDelegateRemovedEvent
}

export function createEditorSetEvent(
  groupId: Bytes,
  editor: Address
): EditorSet {
  let editorSetEvent = changetype<EditorSet>(newMockEvent())

  editorSetEvent.parameters = new Array()

  editorSetEvent.parameters.push(
    new ethereum.EventParam("groupId", ethereum.Value.fromFixedBytes(groupId))
  )
  editorSetEvent.parameters.push(
    new ethereum.EventParam("editor", ethereum.Value.fromAddress(editor))
  )

  return editorSetEvent
}

export function createGroupPolicyAccessSetEvent(
  groupId: Bytes,
  policyAccessHash: Bytes,
  policies: Array<Address>
): GroupPolicyAccessSet {
  let groupPolicyAccessSetEvent = changetype<GroupPolicyAccessSet>(
    newMockEvent()
  )

  groupPolicyAccessSetEvent.parameters = new Array()

  groupPolicyAccessSetEvent.parameters.push(
    new ethereum.EventParam("groupId", ethereum.Value.fromFixedBytes(groupId))
  )
  groupPolicyAccessSetEvent.parameters.push(
    new ethereum.EventParam(
      "policyAccessHash",
      ethereum.Value.fromFixedBytes(policyAccessHash)
    )
  )
  groupPolicyAccessSetEvent.parameters.push(
    new ethereum.EventParam(
      "policies",
      ethereum.Value.fromAddressArray(policies)
    )
  )

  return groupPolicyAccessSetEvent
}

export function createRemovedDelegateFromGroupEvent(
  groupId: Bytes,
  delegate: Address
): RemovedDelegateFromGroup {
  let removedDelegateFromGroupEvent = changetype<RemovedDelegateFromGroup>(
    newMockEvent()
  )

  removedDelegateFromGroupEvent.parameters = new Array()

  removedDelegateFromGroupEvent.parameters.push(
    new ethereum.EventParam("groupId", ethereum.Value.fromFixedBytes(groupId))
  )
  removedDelegateFromGroupEvent.parameters.push(
    new ethereum.EventParam("delegate", ethereum.Value.fromAddress(delegate))
  )

  return removedDelegateFromGroupEvent
}

export function createRemovedGroupFromSafeEvent(
  groupId: Bytes,
  safe: Address
): RemovedGroupFromSafe {
  let removedGroupFromSafeEvent = changetype<RemovedGroupFromSafe>(
    newMockEvent()
  )

  removedGroupFromSafeEvent.parameters = new Array()

  removedGroupFromSafeEvent.parameters.push(
    new ethereum.EventParam("groupId", ethereum.Value.fromFixedBytes(groupId))
  )
  removedGroupFromSafeEvent.parameters.push(
    new ethereum.EventParam("safe", ethereum.Value.fromAddress(safe))
  )

  return removedGroupFromSafeEvent
}
