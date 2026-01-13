import { newMockEvent } from "matchstick-as"
import { ethereum, Bytes, Address } from "@graphprotocol/graph-ts"
import { AccessListSet } from "../generated/AllowlistPolicy/AllowlistPolicy"

export function createAccessListSetEvent(
  groupId: Bytes,
  target: Address,
  accesslistHash: Bytes,
  functionAccesses: Array<ethereum.Tuple>
): AccessListSet {
  let accessListSetEvent = changetype<AccessListSet>(newMockEvent())

  accessListSetEvent.parameters = new Array()

  accessListSetEvent.parameters.push(
    new ethereum.EventParam("groupId", ethereum.Value.fromFixedBytes(groupId))
  )
  accessListSetEvent.parameters.push(
    new ethereum.EventParam("target", ethereum.Value.fromAddress(target))
  )
  accessListSetEvent.parameters.push(
    new ethereum.EventParam(
      "accesslistHash",
      ethereum.Value.fromFixedBytes(accesslistHash)
    )
  )
  accessListSetEvent.parameters.push(
    new ethereum.EventParam(
      "functionAccesses",
      ethereum.Value.fromTupleArray(functionAccesses)
    )
  )

  return accessListSetEvent
}
