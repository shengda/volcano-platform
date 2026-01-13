import { newMockEvent } from "matchstick-as"
import { ethereum, Bytes, Address } from "@graphprotocol/graph-ts"
import {
  DestinationAdded,
  DestinationRemoved,
  SpendingLimitsSet
} from "../generated/SpendingLimitPolicy/SpendingLimitPolicy"

export function createDestinationAddedEvent(
  groupId: Bytes,
  token: Address,
  destination: Address
): DestinationAdded {
  let destinationAddedEvent = changetype<DestinationAdded>(newMockEvent())

  destinationAddedEvent.parameters = new Array()

  destinationAddedEvent.parameters.push(
    new ethereum.EventParam("groupId", ethereum.Value.fromFixedBytes(groupId))
  )
  destinationAddedEvent.parameters.push(
    new ethereum.EventParam("token", ethereum.Value.fromAddress(token))
  )
  destinationAddedEvent.parameters.push(
    new ethereum.EventParam(
      "destination",
      ethereum.Value.fromAddress(destination)
    )
  )

  return destinationAddedEvent
}

export function createDestinationRemovedEvent(
  groupId: Bytes,
  token: Address,
  destination: Address
): DestinationRemoved {
  let destinationRemovedEvent = changetype<DestinationRemoved>(newMockEvent())

  destinationRemovedEvent.parameters = new Array()

  destinationRemovedEvent.parameters.push(
    new ethereum.EventParam("groupId", ethereum.Value.fromFixedBytes(groupId))
  )
  destinationRemovedEvent.parameters.push(
    new ethereum.EventParam("token", ethereum.Value.fromAddress(token))
  )
  destinationRemovedEvent.parameters.push(
    new ethereum.EventParam(
      "destination",
      ethereum.Value.fromAddress(destination)
    )
  )

  return destinationRemovedEvent
}

export function createSpendingLimitsSetEvent(
  groupId: Bytes,
  token: Address,
  limitHash: Bytes,
  limits: Array<ethereum.Tuple>
): SpendingLimitsSet {
  let spendingLimitsSetEvent = changetype<SpendingLimitsSet>(newMockEvent())

  spendingLimitsSetEvent.parameters = new Array()

  spendingLimitsSetEvent.parameters.push(
    new ethereum.EventParam("groupId", ethereum.Value.fromFixedBytes(groupId))
  )
  spendingLimitsSetEvent.parameters.push(
    new ethereum.EventParam("token", ethereum.Value.fromAddress(token))
  )
  spendingLimitsSetEvent.parameters.push(
    new ethereum.EventParam(
      "limitHash",
      ethereum.Value.fromFixedBytes(limitHash)
    )
  )
  spendingLimitsSetEvent.parameters.push(
    new ethereum.EventParam("limits", ethereum.Value.fromTupleArray(limits))
  )

  return spendingLimitsSetEvent
}
