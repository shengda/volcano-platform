// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {AutomationManager} from "../automations/AutomationManager.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {TwapThruGelato} from "./TwapThruGelato.sol";

abstract contract TwapLiquidityRemover is TwapThruGelato {
  using SafeERC20 for IERC20;

  event CalculatedSellAmount(
    bytes32 indexed taskId,
    uint256 indexed amountToSellPerStep,
    address indexed tokenAddress
  );
  event PreLiquidateInfo(
    address indexed tokenAddress,
    uint256 indexed totalLiquidity,
    uint256 indexed liquidityToRemove
  );
  event ReceivedTokenAmounts(
    uint256 indexed amount,
    address indexed tokenAddress
  );
  error InvalidSteps(uint256 steps);
  uint16 public constant MAX_BASIS_POINTS = 10_000;
  uint16 public constant MAX_STEPS = 1000;

  function immediateRemovalAndGetTokenToSell(
    bytes calldata removalArgs
  ) public virtual returns (uint256 amountToSell, address tokenToSell);

  function immediateRemovalThenOffchainAutomation(
    bytes calldata removalArgs,
    address automationManager,
    AutomationManager.OffchainAutomationRequest calldata automationRequest
  ) public {
    uint256 steps = automationRequest.maxExecutions;
    if (steps <= 0 || steps > MAX_STEPS) {
      revert InvalidSteps(steps);
    }
    (
      uint256 amountToSell,
      address tokenToSell
    ) = immediateRemovalAndGetTokenToSell(removalArgs);
    bytes32 taskId = _initiateOffchainAutomation(
      automationManager,
      automationRequest
    );
    uint256 amountToSellPerStep = amountToSell / steps;
    emit CalculatedSellAmount(taskId, amountToSellPerStep, tokenToSell);
  }
}
