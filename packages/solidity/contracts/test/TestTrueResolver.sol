// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import {ITriggerResolver} from "../interfaces/ITriggerResolver.sol";

contract TestTrueResolver is ITriggerResolver {
  function validate(bytes calldata triggerArgs) external view returns (bool) {
    return true;
  }
}
