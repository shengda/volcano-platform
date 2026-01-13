// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import {SpendingLimitPolicy, SpendingLimit, TokenTransfer} from "../core/policies/SpendingLimitPolicy.sol";
import {PolicyTypes} from "../lib/PolicyTypes.sol";

// We are deploying this contract, so that we can test the internal functions of SpendingLimitPolicy
contract ExposedTestSpendingLimitPolicy is SpendingLimitPolicy {
  constructor(address _manager) SpendingLimitPolicy(_manager) {}

  function getAndUpdateSpentPerTimePeriod(
    address safe,
    address delegate,
    address token,
    uint256 value
  ) public returns (PolicyTypes.SpentPerTimePeriodMin memory spent) {
    return _getAndUpdateSpentPerTimePeriod(safe, delegate, token, value);
  }

  function verifyActiveSpendingLimits(
    bytes32 groupId,
    address token,
    bytes32 limitAccessList,
    SpendingLimit[] memory limits
  ) public pure {
    _verifyActiveSpendingLimits(groupId, token, limitAccessList, limits);
  }

  function decodeTransfer(
    address to,
    uint256 value,
    bytes calldata data
  ) public pure returns (bool, TokenTransfer memory) {
    return _decodeTransfer(to, value, data);
  }
}
