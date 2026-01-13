// SPDX-License-Identifier: MIT

pragma solidity ^0.8.18;
import {Script, console} from "forge-std/Script.sol";
import {SwapLimitPolicy} from "../contracts/core/policies/SwapLimitPolicy.sol";
import {PolicyManager} from "../contracts/core/PolicyManager.sol";

struct DeployedSpendingLimit {
  address swapLimitPolicyAddress;
  address policyManagerAddress;
}

contract DeploySwapLimitPolicy is Script {
  function run() external returns (DeployedSpendingLimit memory) {
    address policyManagerAddress = deployPolicyManager();
    address swapLimitPolicyAddress = deploySwapLimitPolicy(
      policyManagerAddress
    );
    return
      DeployedSpendingLimit({
        swapLimitPolicyAddress: swapLimitPolicyAddress,
        policyManagerAddress: policyManagerAddress
      });
  }

  function deployPolicyManager() public returns (address) {
    vm.startBroadcast();
    PolicyManager policyManager = new PolicyManager();
    vm.stopBroadcast();
    return address(policyManager);
  }

  function deploySwapLimitPolicy(
    address policyManagerAddress
  ) public returns (address) {
    vm.startBroadcast();
    SwapLimitPolicy swapLimitPolicy = new SwapLimitPolicy(
      policyManagerAddress,
      0xDef1C0ded9bec7F1a1670819833240f027b25EfF
    );
    vm.stopBroadcast();
    return address(swapLimitPolicy);
  }
}
