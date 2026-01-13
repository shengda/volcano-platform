// SPDX-License-Identifier: MIT

pragma solidity ^0.8.18;
import {Script, console} from "forge-std/Script.sol";
import {SpendingLimitPolicy} from "../contracts/core/policies/SpendingLimitPolicy.sol";
import {PolicyManager} from "../contracts/core/PolicyManager.sol";

struct DeployedSpendingLimit {
  address spendingLimitPolicyAddress;
  address policyManagerAddress;
}

contract DeploySpendingLimitPolicy is Script {
  function run() external returns (DeployedSpendingLimit memory) {
    address policyManagerAddress = deployPolicyManager();
    address spendingLimitPolicyAddress = deploySpendingLimitPolicy(
      policyManagerAddress
    );
    return
      DeployedSpendingLimit({
        spendingLimitPolicyAddress: spendingLimitPolicyAddress,
        policyManagerAddress: policyManagerAddress
      });
  }

  function deployPolicyManager() public returns (address) {
    vm.startBroadcast();
    PolicyManager policyManager = new PolicyManager();
    vm.stopBroadcast();
    return address(policyManager);
  }

  function deploySpendingLimitPolicy(
    address policyManagerAddress
  ) public returns (address) {
    vm.startBroadcast();
    SpendingLimitPolicy spendingLimitPolicy = new SpendingLimitPolicy(
      policyManagerAddress
    );
    vm.stopBroadcast();
    return address(spendingLimitPolicy);
  }
}
