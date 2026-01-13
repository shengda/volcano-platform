// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {IUniswapV2Factory} from "../interfaces/IUniswapV2Factory.sol";
import {IUniswapV2Router} from "../interfaces/IUniswapV2Router.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {TwapLiquidityRemover} from "./TwapLiquidityRemover.sol";

contract UniswapLiquidityRemover is TwapLiquidityRemover {
  using SafeERC20 for IERC20;

  struct UniswapRemovalArgs {
    address tokenToSell;
    address tokenToBuy;
    address router;
    uint16 basisPoints;
  }

  error InvalidBasisPoints();

  function immediateRemovalAndGetTokenToSell(
    bytes calldata removalArgs
  ) public override returns (uint256 amountToSell, address tokenToSell) {
    UniswapRemovalArgs memory request = abi.decode(
      removalArgs,
      (UniswapRemovalArgs)
    );

    if (request.basisPoints <= 0 || request.basisPoints > MAX_BASIS_POINTS) {
      revert InvalidBasisPoints();
    }

    address factory = IUniswapV2Router(request.router).factory();

    address pairAddress = IUniswapV2Factory(factory).getPair(
      request.tokenToSell,
      request.tokenToBuy
    );

    // this will be called as a delegate call --> address this = safe
    uint256 liquidity = IERC20(pairAddress).balanceOf(address(this));

    uint256 liquidityToRemove = (liquidity * request.basisPoints) /
      MAX_BASIS_POINTS;
    emit PreLiquidateInfo(pairAddress, liquidity, liquidityToRemove);

    IERC20(pairAddress).safeIncreaseAllowance(
      request.router,
      liquidityToRemove
    );

    // remove position from LP
    (
      uint256 tokenToSellAmount,
      uint256 receivedTokenBAmount
    ) = IUniswapV2Router(request.router).removeLiquidity(
        request.tokenToSell,
        request.tokenToBuy,
        liquidityToRemove,
        0,
        0,
        address(this),
        block.timestamp + 1 days // + 1 days for safety
      );

    emit ReceivedTokenAmounts(tokenToSellAmount, request.tokenToSell);
    emit ReceivedTokenAmounts(receivedTokenBAmount, request.tokenToBuy);

    return (tokenToSellAmount, request.tokenToSell);
  }
}
