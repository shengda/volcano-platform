import {
  assert,
  describe,
  test,
  clearStore,
  beforeAll,
  afterAll
} from "matchstick-as/assembly/index"
import { Bytes, Address } from "@graphprotocol/graph-ts"
import { AddedDelegateToGroup } from "../generated/schema"
import { AddedDelegateToGroup as AddedDelegateToGroupEvent } from "../generated/PolicyManager/PolicyManager"
import { handleAddedDelegateToGroup } from "../src/policy-manager"
import { createAddedDelegateToGroupEvent } from "./policy-manager-utils"

// Tests structure (matchstick-as >=0.5.0)
// https://thegraph.com/docs/en/developer/matchstick/#tests-structure-0-5-0

describe("Describe entity assertions", () => {
  beforeAll(() => {
    let groupId = Bytes.fromI32(1234567890)
    let delegate = Address.fromString(
      "0x0000000000000000000000000000000000000001"
    )
    let newAddedDelegateToGroupEvent = createAddedDelegateToGroupEvent(
      groupId,
      delegate
    )
    handleAddedDelegateToGroup(newAddedDelegateToGroupEvent)
  })

  afterAll(() => {
    clearStore()
  })

  // For more test scenarios, see:
  // https://thegraph.com/docs/en/developer/matchstick/#write-a-unit-test

  test("AddedDelegateToGroup created and stored", () => {
    assert.entityCount("AddedDelegateToGroup", 1)

    // 0xa16081f360e3847006db660bae1c6d1b2e17ec2a is the default address used in newMockEvent() function
    assert.fieldEquals(
      "AddedDelegateToGroup",
      "0xa16081f360e3847006db660bae1c6d1b2e17ec2a-1",
      "groupId",
      "1234567890"
    )
    assert.fieldEquals(
      "AddedDelegateToGroup",
      "0xa16081f360e3847006db660bae1c6d1b2e17ec2a-1",
      "delegate",
      "0x0000000000000000000000000000000000000001"
    )

    // More assert options:
    // https://thegraph.com/docs/en/developer/matchstick/#asserts
  })
})
