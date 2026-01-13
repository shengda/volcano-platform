// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";

// We are deploying this contract, as a mimic of the swapping/limit order defi router we are using
contract TestSwapRouter {
  constructor() {}

  /**
    In order to use this, you must give approval to this contract for the sell token.
    This contract will already have the entire amount of the buy token.
    tokens[0] is sell token
   */
  function sellToUniswap(
    IERC20[] calldata tokens,
    uint256 sellAmount,
    uint256 minBuyAmount,
    bool isSushi
  ) public {
    IERC20 sellToken = tokens[0];
    IERC20 buyToken = tokens[1];
    sellToken.transferFrom(msg.sender, address(1), sellAmount);
    buyToken.transfer(msg.sender, sellAmount);
  }
}
