// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {SignatureValidatorLib} from "../lib/SignatureValidatorLib.sol";
import {PolicyManager} from "../core/PolicyManager.sol";
import {IntentActionManager} from "../automations/IntentActionManager.sol";
import {ISafe} from "../interfaces/ISafe.sol";

contract TestPolicyManagerV2 is PolicyManager {
  function addition() external pure returns (bool) {
    return true;
  }
}
