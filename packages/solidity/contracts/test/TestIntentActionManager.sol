// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;
import {SignatureValidatorLib} from "../lib/SignatureValidatorLib.sol";
import {IntentActionManager} from "../automations/IntentActionManager.sol";
import {ISafe} from "../interfaces/ISafe.sol";

contract TestIntentActionManager is IntentActionManager {
  function triggerWrapper(
    SafeIntent calldata safeIntent,
    bytes calldata ownerSignatures
  ) external virtual onlyOwner {
    this.trigger(safeIntent, ownerSignatures);
  }
}
