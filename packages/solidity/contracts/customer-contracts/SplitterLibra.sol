// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {IUniswapV2Router} from "../interfaces/IUniswapV2Router.sol";

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

// goal:
// distributing to 8 investors. so for now, 6 investors will want the Xai tokens converted to USDT,
// then distributed to them. 2 of the investors want to hold onto the Xai tokens
// Xai tokens to USDT

contract SplitterLibra {
  using SafeERC20 for IERC20;

  address public immutable router;

  constructor(address _router) {
    router = _router;
  }

  function split(
    address[] memory simpleSplit,
    address[] memory swapAndSplit,
    address tokenToSplit,
    // address[] memory path
    address tokenToReceive
  ) public {
    // fetch the balance of tokenToSplit
    uint256 balance = IERC20(tokenToSplit).balanceOf(address(this));

    uint8 splitBetween = uint8(simpleSplit.length + swapAndSplit.length);
    uint256 splitAmount = balance / splitBetween;

    // send each of those simple splits what they deserve
    for (uint8 i = 0; i < simpleSplit.length; ) {
      IERC20(tokenToSplit).safeTransfer(simpleSplit[i], splitAmount);
      unchecked {
        ++i;
      }
    }

    // then swap the rest of the tokens to the tokenToSwapTo
    uint256 remainingBalance = IERC20(tokenToSplit).balanceOf(address(this));

    // first approve the transfer
    IERC20(tokenToSplit).safeIncreaseAllowance(router, remainingBalance);

    // hackily lazily build our path
    address[] memory path = new address[](2);
    path[0] = tokenToSplit;
    path[1] = tokenToReceive;

    // actually swap the tokens for tokenToReceive
    uint256[] memory amounts = IUniswapV2Router(router)
      .swapExactTokensForTokens(
        remainingBalance,
        0,
        path,
        address(this),
        block.timestamp + 1 minutes
      );

    uint256 swapAndSplitLength = swapAndSplit.length;
    uint256 complexSplitAmount = amounts[amounts.length - 1] /
      swapAndSplitLength;

    // then actually split the amounts between all the people
    for (uint8 i = 0; i < swapAndSplitLength; ) {
      IERC20(path[path.length - 1]).safeTransfer(
        swapAndSplit[i],
        complexSplitAmount
      );
      unchecked {
        ++i;
      }
    }
  }

  receive() external payable {}

  fallback() external payable {}
}
