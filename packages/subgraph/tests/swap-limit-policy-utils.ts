import { newMockEvent } from "matchstick-as"
import { ethereum, Bytes, Address } from "@graphprotocol/graph-ts"
import { SwapLimitsSet } from "../generated/SwapLimitPolicy/SwapLimitPolicy"

export function createSwapLimitsSetEvent(
  groupId: Bytes,
  inputToken: Address,
  limitHash: Bytes,
  limits: Array<ethereum.Tuple>
): SwapLimitsSet {
  let swapLimitsSetEvent = changetype<SwapLimitsSet>(newMockEvent())

  swapLimitsSetEvent.parameters = new Array()

  swapLimitsSetEvent.parameters.push(
    new ethereum.EventParam("groupId", ethereum.Value.fromFixedBytes(groupId))
  )
  swapLimitsSetEvent.parameters.push(
    new ethereum.EventParam(
      "inputToken",
      ethereum.Value.fromAddress(inputToken)
    )
  )
  swapLimitsSetEvent.parameters.push(
    new ethereum.EventParam(
      "limitHash",
      ethereum.Value.fromFixedBytes(limitHash)
    )
  )
  swapLimitsSetEvent.parameters.push(
    new ethereum.EventParam("limits", ethereum.Value.fromTupleArray(limits))
  )

  return swapLimitsSetEvent
}
