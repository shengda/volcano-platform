import {
  assert,
  describe,
  test,
  clearStore,
  beforeAll,
  afterAll
} from "matchstick-as/assembly/index"
import { Address, Bytes, BigInt } from "@graphprotocol/graph-ts"
import { AutomationCancelled } from "../generated/schema"
import { AutomationCancelled as AutomationCancelledEvent } from "../generated/AutomationManager/AutomationManager"
import { handleAutomationCancelled } from "../src/automation-manager"
import { createAutomationCancelledEvent } from "./automation-manager-utils"

// Tests structure (matchstick-as >=0.5.0)
// https://thegraph.com/docs/en/developer/matchstick/#tests-structure-0-5-0

describe("Describe entity assertions", () => {
  beforeAll(() => {
    let safe = Address.fromString("0x0000000000000000000000000000000000000001")
    let taskId = Bytes.fromI32(1234567890)
    let automationNonce = BigInt.fromI32(234)
    let newAutomationCancelledEvent = createAutomationCancelledEvent(
      safe,
      taskId,
      automationNonce
    )
    handleAutomationCancelled(newAutomationCancelledEvent)
  })

  afterAll(() => {
    clearStore()
  })

  // For more test scenarios, see:
  // https://thegraph.com/docs/en/developer/matchstick/#write-a-unit-test

  test("AutomationCancelled created and stored", () => {
    assert.entityCount("AutomationCancelled", 1)

    // 0xa16081f360e3847006db660bae1c6d1b2e17ec2a is the default address used in newMockEvent() function
    assert.fieldEquals(
      "AutomationCancelled",
      "0xa16081f360e3847006db660bae1c6d1b2e17ec2a-1",
      "safe",
      "0x0000000000000000000000000000000000000001"
    )
    assert.fieldEquals(
      "AutomationCancelled",
      "0xa16081f360e3847006db660bae1c6d1b2e17ec2a-1",
      "taskId",
      "1234567890"
    )
    assert.fieldEquals(
      "AutomationCancelled",
      "0xa16081f360e3847006db660bae1c6d1b2e17ec2a-1",
      "automationNonce",
      "234"
    )

    // More assert options:
    // https://thegraph.com/docs/en/developer/matchstick/#asserts
  })
})
