// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {SafeTypes} from "./SafeTypes.sol";

library PolicyTypes {
  // Action taken by policy for the target transaction.
  enum PolicyAction {
    Allowed,
    Skipped
  }

  struct PolicyOutput {
    PolicyAction action;
    uint8 approvals; // This is valid only when action is Allowed.
  }

  struct FunctionAccess {
    bytes4 sig;
    uint256 valueLimit;
    SafeTypes.Operation operation; // Specify the allowed operation type
    uint8 approvals;
  }

  struct Action {
    SafeTypes.Tx transaction;
    uint256 transactionIndex; // we require a transaction index to prevent replay transactions. As soon as a transaction is
    // validated and executed, we will automatically store that transaction as completed, so no one can submit the same
    // transaction again.
  }

  /**
   * @param safe The address of the safe for which the policy is being validated
   * @param groupId The unique identifier of the group associated with the policy
   * @param action The transaction action details
   * @param policyProof Data proving compliance with the policy, encoded as `FunctionAccess[]`
   */
  struct ValidatePolicyTx {
    address safe;
    address delegate;
    bytes32 groupId;
    Action action;
    bytes policyProof;
  }

  enum TimePeriod {
    Hourly,
    Daily,
    Weekly,
    Monthly
  }

  struct SpentPerTimePeriod {
    uint256 hourlySpent;
    uint256 dailySpent;
    uint256 weeklySpent;
    uint256 monthlySpent;
    uint40 hourlyReset;
    uint40 dailyReset;
    uint40 weeklyReset;
    uint40 monthlyReset;
  }

  struct SpentPerTimePeriodMin {
    uint256 hourlySpent;
    uint256 dailySpent;
    uint256 weeklySpent;
    uint256 monthlySpent;
  }

  bytes32 constant EMPTY = bytes32(0);
  bytes32 constant DEACTIVATED_VALUE = bytes32(uint256(1));
  bytes32 constant ALLOW_ALL_VALUE = bytes32(uint256(2));

  address constant ALLOW_ALL_ADDRESS = address(1);

  uint24 constant SECONDS_PER_HOUR = 3600;
  uint24 constant SECONDS_PER_DAY = 86400;
  uint24 constant SECONDS_PER_WEEK = 604800;
  uint24 constant SECONDS_PER_MONTH = 2592000;

  address constant ETH = 0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE;
}
