import {
  assert,
  describe,
  test,
  clearStore,
  beforeAll,
  afterAll
} from "matchstick-as/assembly/index"
import { Bytes, Address } from "@graphprotocol/graph-ts"
import { SwapLimitsSet } from "../generated/schema"
import { SwapLimitsSet as SwapLimitsSetEvent } from "../generated/SwapLimitPolicy/SwapLimitPolicy"
import { handleSwapLimitsSet } from "../src/swap-limit-policy"
import { createSwapLimitsSetEvent } from "./swap-limit-policy-utils"

// Tests structure (matchstick-as >=0.5.0)
// https://thegraph.com/docs/en/developer/matchstick/#tests-structure-0-5-0

describe("Describe entity assertions", () => {
  beforeAll(() => {
    let groupId = Bytes.fromI32(1234567890)
    let inputToken = Address.fromString(
      "0x0000000000000000000000000000000000000001"
    )
    let limitHash = Bytes.fromI32(1234567890)
    let limits = ["ethereum.Tuple Not implemented"]
    let newSwapLimitsSetEvent = createSwapLimitsSetEvent(
      groupId,
      inputToken,
      limitHash,
      limits
    )
    handleSwapLimitsSet(newSwapLimitsSetEvent)
  })

  afterAll(() => {
    clearStore()
  })

  // For more test scenarios, see:
  // https://thegraph.com/docs/en/developer/matchstick/#write-a-unit-test

  test("SwapLimitsSet created and stored", () => {
    assert.entityCount("SwapLimitsSet", 1)

    // 0xa16081f360e3847006db660bae1c6d1b2e17ec2a is the default address used in newMockEvent() function
    assert.fieldEquals(
      "SwapLimitsSet",
      "0xa16081f360e3847006db660bae1c6d1b2e17ec2a-1",
      "groupId",
      "1234567890"
    )
    assert.fieldEquals(
      "SwapLimitsSet",
      "0xa16081f360e3847006db660bae1c6d1b2e17ec2a-1",
      "inputToken",
      "0x0000000000000000000000000000000000000001"
    )
    assert.fieldEquals(
      "SwapLimitsSet",
      "0xa16081f360e3847006db660bae1c6d1b2e17ec2a-1",
      "limitHash",
      "1234567890"
    )
    assert.fieldEquals(
      "SwapLimitsSet",
      "0xa16081f360e3847006db660bae1c6d1b2e17ec2a-1",
      "limits",
      "[ethereum.Tuple Not implemented]"
    )

    // More assert options:
    // https://thegraph.com/docs/en/developer/matchstick/#asserts
  })
})
