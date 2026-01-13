import {
  assert,
  describe,
  test,
  clearStore,
  beforeAll,
  afterAll
} from "matchstick-as/assembly/index"
import { Bytes, Address } from "@graphprotocol/graph-ts"
import { AccessListSet } from "../generated/schema"
import { AccessListSet as AccessListSetEvent } from "../generated/AllowlistPolicy/AllowlistPolicy"
import { handleAccessListSet } from "../src/allowlist-policy"
import { createAccessListSetEvent } from "./allowlist-policy-utils"

// Tests structure (matchstick-as >=0.5.0)
// https://thegraph.com/docs/en/developer/matchstick/#tests-structure-0-5-0

describe("Describe entity assertions", () => {
  beforeAll(() => {
    let groupId = Bytes.fromI32(1234567890)
    let target = Address.fromString(
      "0x0000000000000000000000000000000000000001"
    )
    let accesslistHash = Bytes.fromI32(1234567890)
    let functionAccesses = ["ethereum.Tuple Not implemented"]
    let newAccessListSetEvent = createAccessListSetEvent(
      groupId,
      target,
      accesslistHash,
      functionAccesses
    )
    handleAccessListSet(newAccessListSetEvent)
  })

  afterAll(() => {
    clearStore()
  })

  // For more test scenarios, see:
  // https://thegraph.com/docs/en/developer/matchstick/#write-a-unit-test

  test("AccessListSet created and stored", () => {
    assert.entityCount("AccessListSet", 1)

    // 0xa16081f360e3847006db660bae1c6d1b2e17ec2a is the default address used in newMockEvent() function
    assert.fieldEquals(
      "AccessListSet",
      "0xa16081f360e3847006db660bae1c6d1b2e17ec2a-1",
      "groupId",
      "1234567890"
    )
    assert.fieldEquals(
      "AccessListSet",
      "0xa16081f360e3847006db660bae1c6d1b2e17ec2a-1",
      "target",
      "0x0000000000000000000000000000000000000001"
    )
    assert.fieldEquals(
      "AccessListSet",
      "0xa16081f360e3847006db660bae1c6d1b2e17ec2a-1",
      "accesslistHash",
      "1234567890"
    )
    assert.fieldEquals(
      "AccessListSet",
      "0xa16081f360e3847006db660bae1c6d1b2e17ec2a-1",
      "functionAccesses",
      "[ethereum.Tuple Not implemented]"
    )

    // More assert options:
    // https://thegraph.com/docs/en/developer/matchstick/#asserts
  })
})
