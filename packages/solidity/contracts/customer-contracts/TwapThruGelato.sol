// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {AutomationManager} from "../automations/AutomationManager.sol";

abstract contract TwapThruGelato {
  function _initiateOffchainAutomation(
    address automationManager,
    AutomationManager.OffchainAutomationRequest calldata automationRequest
  ) internal returns (bytes32 taskId) {
    return
      AutomationManager(automationManager).createOffchainAutomation(
        automationRequest
      );
  }
}
