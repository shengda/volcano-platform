// SPDX-License-Identifier: MIT

pragma solidity ^0.8.20;

import {Test, console} from "forge-std/Test.sol";
import {SwapLimitPolicy, SwapLimit} from "../../contracts/core/policies/SwapLimitPolicy.sol";
import {PolicyTypes} from "../../contracts/lib/PolicyTypes.sol";
import {IPolicy} from "../../contracts/interfaces/IPolicy.sol";
import {DeploySwapLimitPolicy, DeployedSpendingLimit} from "../../script/DeploySwapLimitPolicy.s.sol";
import {PolicyManager} from "../../contracts/core/PolicyManager.sol";
import {GroupManager} from "../../contracts/core/GroupManager.sol";

// base test class for unit and integration to inherit from
contract SwapLimitPolicyTest is Test {
  SwapLimitPolicy swapLimitPolicy;
  PolicyManager policyManager;
  address safe = makeAddr("safe");
  address usdc = makeAddr("usdc");
  address editor = makeAddr("editor");

  function setUp() public {
    DeploySwapLimitPolicy deployer = new DeploySwapLimitPolicy();
    DeployedSpendingLimit memory deployedResult = deployer.run();
    policyManager = PolicyManager(deployedResult.policyManagerAddress);
    swapLimitPolicy = SwapLimitPolicy(deployedResult.swapLimitPolicyAddress);
  }

  function test_expectRevertBadInputAmount() public {
    vm.startPrank(address(safe));
    bytes32 groupId = bytes32(uint256(9));
    GroupManager(address(policyManager)).addGroupToSafe(groupId);
    vm.stopPrank();
    vm.startPrank(editor);
    GroupManager(address(policyManager)).initializeEditor(groupId);
    vm.stopPrank();

    IPolicy[] memory policiesInterfaces_ = new IPolicy[](1);
    policiesInterfaces_[0] = IPolicy(address(0));

    SwapLimit[] memory swapLimit = new SwapLimit[](3);
    swapLimit[0] = SwapLimit({
      inputTokenAmount: 1000 ether,
      outputToken: address(0x1),
      timePeriod: PolicyTypes.TimePeriod.Daily
    });
    swapLimit[1] = SwapLimit({
      inputTokenAmount: 500 ether,
      outputToken: address(0x1),
      timePeriod: PolicyTypes.TimePeriod.Weekly
    });
    swapLimit[2] = SwapLimit({
      inputTokenAmount: 1500 ether,
      outputToken: address(0x2),
      timePeriod: PolicyTypes.TimePeriod.Daily
    });

    vm.startPrank(address(editor));
    vm.expectRevert();
    swapLimitPolicy.addSwapLimits(groupId, usdc, swapLimit);
    vm.stopPrank();
  }

  function test_SuccessBadSortedSwaps() public {
    vm.startPrank(address(safe));
    bytes32 groupId = bytes32(uint256(9));
    GroupManager(address(policyManager)).addGroupToSafe(groupId);
    vm.stopPrank();
    vm.startPrank(editor);
    GroupManager(address(policyManager)).initializeEditor(groupId);
    vm.stopPrank();

    IPolicy[] memory policiesInterfaces_ = new IPolicy[](1);
    policiesInterfaces_[0] = IPolicy(address(0));

    SwapLimit[] memory swapLimit = new SwapLimit[](3);
    swapLimit[0] = SwapLimit({
      inputTokenAmount: 500 ether,
      outputToken: address(0x1),
      timePeriod: PolicyTypes.TimePeriod.Weekly
    });
    swapLimit[1] = SwapLimit({
      inputTokenAmount: 1000 ether,
      outputToken: address(0x1),
      timePeriod: PolicyTypes.TimePeriod.Daily
    });
    swapLimit[2] = SwapLimit({
      inputTokenAmount: 1500 ether,
      outputToken: address(0x2),
      timePeriod: PolicyTypes.TimePeriod.Daily
    });

    vm.startPrank(address(editor));
    swapLimitPolicy.addSwapLimits(groupId, usdc, swapLimit);
    vm.stopPrank();
  }

  function test_ExpectRevertSwapLimitsNotSortedBadTimePeriod() public {
    vm.startPrank(address(safe));
    bytes32 groupId = bytes32(uint256(9));
    GroupManager(address(policyManager)).addGroupToSafe(groupId);
    vm.stopPrank();
    vm.startPrank(editor);
    GroupManager(address(policyManager)).initializeEditor(groupId);
    vm.stopPrank();

    IPolicy[] memory policiesInterfaces_ = new IPolicy[](1);
    policiesInterfaces_[0] = IPolicy(address(0));

    SwapLimit[] memory swapLimit = new SwapLimit[](3);
    swapLimit[0] = SwapLimit({
      inputTokenAmount: 500 ether,
      outputToken: address(0x1),
      timePeriod: PolicyTypes.TimePeriod.Weekly
    });
    swapLimit[1] = SwapLimit({
      inputTokenAmount: 500 ether,
      outputToken: address(0x1),
      timePeriod: PolicyTypes.TimePeriod.Daily
    });
    swapLimit[2] = SwapLimit({
      inputTokenAmount: 1500 ether,
      outputToken: address(0x2),
      timePeriod: PolicyTypes.TimePeriod.Daily
    });

    vm.startPrank(address(editor));
    vm.expectRevert();
    swapLimitPolicy.addSwapLimits(groupId, usdc, swapLimit);
    vm.stopPrank();
  }

  function test_SuccessSwapsWithSameInputAmountDifferentPeriods() public {
    vm.startPrank(address(safe));
    bytes32 groupId = bytes32(uint256(9));
    GroupManager(address(policyManager)).addGroupToSafe(groupId);
    vm.stopPrank();
    vm.startPrank(editor);
    GroupManager(address(policyManager)).initializeEditor(groupId);
    vm.stopPrank();

    IPolicy[] memory policiesInterfaces_ = new IPolicy[](1);
    policiesInterfaces_[0] = IPolicy(address(0));

    SwapLimit[] memory swapLimit = new SwapLimit[](3);
    swapLimit[0] = SwapLimit({
      inputTokenAmount: 500 ether,
      outputToken: address(0x1),
      timePeriod: PolicyTypes.TimePeriod.Daily
    });
    swapLimit[1] = SwapLimit({
      inputTokenAmount: 500 ether,
      outputToken: address(0x1),
      timePeriod: PolicyTypes.TimePeriod.Weekly
    });
    swapLimit[2] = SwapLimit({
      inputTokenAmount: 1500 ether,
      outputToken: address(0x2),
      timePeriod: PolicyTypes.TimePeriod.Daily
    });

    vm.startPrank(address(editor));
    swapLimitPolicy.addSwapLimits(groupId, usdc, swapLimit);
    vm.stopPrank();
  }

  function test_RevertDuplicateOutputTokensForSamePeriodAndInput() public {
    vm.startPrank(address(safe));
    bytes32 groupId = bytes32(uint256(9));
    GroupManager(address(policyManager)).addGroupToSafe(groupId);
    vm.stopPrank();
    vm.startPrank(editor);
    GroupManager(address(policyManager)).initializeEditor(groupId);
    vm.stopPrank();

    IPolicy[] memory policiesInterfaces_ = new IPolicy[](1);
    policiesInterfaces_[0] = IPolicy(address(0));

    SwapLimit[] memory swapLimit = new SwapLimit[](3);
    swapLimit[0] = SwapLimit({
      inputTokenAmount: 500 ether,
      outputToken: address(0x1),
      timePeriod: PolicyTypes.TimePeriod.Daily
    });
    swapLimit[1] = SwapLimit({
      inputTokenAmount: 500 ether,
      timePeriod: PolicyTypes.TimePeriod.Daily,
      outputToken: address(0x1)
    });
    swapLimit[2] = SwapLimit({
      inputTokenAmount: 1500 ether,
      outputToken: address(0x2),
      timePeriod: PolicyTypes.TimePeriod.Daily
    });

    vm.startPrank(address(editor));
    vm.expectRevert();
    swapLimitPolicy.addSwapLimits(groupId, usdc, swapLimit);
    vm.stopPrank();
  }
}
