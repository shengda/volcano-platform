// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import {PolicyManager} from "../core/PolicyManager.sol";

// We are deploying this contract, so that we can test the internal function to SpendingLimitPolicy
contract ExposedPolicyManager is PolicyManager {
  function verifyGroupHasPolicyAccess(
    bytes32 groupId,
    bytes32 policyAccessHash
  ) public view {
    return _verifyGroupHasPolicyAccess(groupId, policyAccessHash);
  }
}
