import {
  assert,
  describe,
  test,
  clearStore,
  beforeAll,
  afterAll
} from "matchstick-as/assembly/index"
import { Bytes, Address } from "@graphprotocol/graph-ts"
import { DestinationAdded } from "../generated/schema"
import { DestinationAdded as DestinationAddedEvent } from "../generated/SpendingLimitPolicy/SpendingLimitPolicy"
import { handleDestinationAdded } from "../src/spending-limit-policy"
import { createDestinationAddedEvent } from "./spending-limit-policy-utils"

// Tests structure (matchstick-as >=0.5.0)
// https://thegraph.com/docs/en/developer/matchstick/#tests-structure-0-5-0

describe("Describe entity assertions", () => {
  beforeAll(() => {
    let groupId = Bytes.fromI32(1234567890)
    let token = Address.fromString("0x0000000000000000000000000000000000000001")
    let destination = Address.fromString(
      "0x0000000000000000000000000000000000000001"
    )
    let newDestinationAddedEvent = createDestinationAddedEvent(
      groupId,
      token,
      destination
    )
    handleDestinationAdded(newDestinationAddedEvent)
  })

  afterAll(() => {
    clearStore()
  })

  // For more test scenarios, see:
  // https://thegraph.com/docs/en/developer/matchstick/#write-a-unit-test

  test("DestinationAdded created and stored", () => {
    assert.entityCount("DestinationAdded", 1)

    // 0xa16081f360e3847006db660bae1c6d1b2e17ec2a is the default address used in newMockEvent() function
    assert.fieldEquals(
      "DestinationAdded",
      "0xa16081f360e3847006db660bae1c6d1b2e17ec2a-1",
      "groupId",
      "1234567890"
    )
    assert.fieldEquals(
      "DestinationAdded",
      "0xa16081f360e3847006db660bae1c6d1b2e17ec2a-1",
      "token",
      "0x0000000000000000000000000000000000000001"
    )
    assert.fieldEquals(
      "DestinationAdded",
      "0xa16081f360e3847006db660bae1c6d1b2e17ec2a-1",
      "destination",
      "0x0000000000000000000000000000000000000001"
    )

    // More assert options:
    // https://thegraph.com/docs/en/developer/matchstick/#asserts
  })
})
