// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import {TriggerResolverLib} from "../lib/TriggerResolverLib.sol";

contract ExposedTriggerResolverLib {
  function isValid(
    TriggerResolverLib.TriggerResolverNode[] calldata triggerResolverTree,
    uint8 indexAccess
  ) public view returns (bool) {
    return TriggerResolverLib._isValid(triggerResolverTree, indexAccess);
  }
}
