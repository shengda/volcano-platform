// SPDX-License-Identifier: MIT

pragma solidity ^0.8.18;

import {Test, console} from "forge-std/Test.sol";
import {SpendingLimitPolicy, SpendingLimit} from "../../contracts/core/policies/SpendingLimitPolicy.sol";
import {PolicyTypes} from "../../contracts/lib/PolicyTypes.sol";
import {DeploySpendingLimitPolicy, DeployedSpendingLimit} from "../../script/DeploySpendingLimitPolicy.s.sol";

// base test class for unit and integration to inherit from
contract SpendingLimitPolicyTest is Test {
  SpendingLimitPolicy spendingLimitPolicy;

  function setUp() public {
    DeploySpendingLimitPolicy deployer = new DeploySpendingLimitPolicy();
    DeployedSpendingLimit memory deployedResult = deployer.run();
    spendingLimitPolicy = SpendingLimitPolicy(
      deployedResult.spendingLimitPolicyAddress
    );
  }

  function test_SpendingLimitPolicy_isSpendingLimitNotSorted() public {
    /// Create an unsorted array of SpendingLimit structs
    /// The valueLimit decreases while the timePeriod increases, which should be invalid
    SpendingLimit[] memory limits_ = new SpendingLimit[](3);
    limits_[0] = SpendingLimit({
      valueLimit: 1000, /// valueLimit 1000
      timePeriod: PolicyTypes.TimePeriod.Daily, // Daily
      approvals: 1
    });
    limits_[1] = SpendingLimit({
      valueLimit: 900, /// Decreasing valueLimit 900
      timePeriod: PolicyTypes.TimePeriod.Weekly, // Weekly (timePeriod increases)
      approvals: 2
    });
    limits_[2] = SpendingLimit({
      valueLimit: 899, /// Decreasing valueLimit 800
      timePeriod: PolicyTypes.TimePeriod.Weekly, // Monthly (timePeriod increases)
      approvals: 3
    });

    /// Call isSpendingLimitSorted with the unsorted limits array
    bool isSorted = spendingLimitPolicy.isSpendingLimitSorted(limits_);

    /// Assert that isSpendingLimitSorted incorrectly returns true due to the logic error
    assertFalse(isSorted);
  }

  function test_SpendingLimitPolicy_isSpendingLimitSorted() public {
    /// Create an unsorted array of SpendingLimit structs
    /// The valueLimit decreases while the timePeriod increases, which should be invalid
    SpendingLimit[] memory limits_ = new SpendingLimit[](3);
    limits_[0] = SpendingLimit({
      valueLimit: 1000, /// valueLimit 1000
      timePeriod: PolicyTypes.TimePeriod.Daily, // Daily
      approvals: 1
    });
    limits_[1] = SpendingLimit({
      valueLimit: 900, /// Decreasing valueLimit 900
      timePeriod: PolicyTypes.TimePeriod.Weekly, // Weekly (timePeriod increases)
      approvals: 2
    });
    limits_[2] = SpendingLimit({
      valueLimit: 901, /// Decreasing valueLimit 800
      timePeriod: PolicyTypes.TimePeriod.Weekly, // Monthly (timePeriod increases)
      approvals: 3
    });

    /// Call isSpendingLimitSorted with the unsorted limits array
    bool isSorted = spendingLimitPolicy.isSpendingLimitSorted(limits_);

    /// Assert that isSpendingLimitSorted incorrectly returns true due to the logic error
    assertTrue(isSorted);
  }
}
