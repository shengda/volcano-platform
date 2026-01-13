// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {AutomationManager} from "../automations/AutomationManager.sol";
import {IStableSwap} from "../interfaces/IStableSwap.sol";
import {TwapThruGelato} from "./TwapThruGelato.sol";
import {TwapLiquidityRemover} from "./TwapLiquidityRemover.sol";

contract CurveLiquidityRemover is TwapLiquidityRemover {
  struct CurveRemovalArgs {
    address poolAddress;
    address tokenToSell;
    uint16 basisPoints;
    uint256[] minAmounts;
  }
  error InvalidBasisPoints();
  error LiquidityRemovalFailed(address poolAddress, address safe);

  function immediateRemoval(
    address poolAddress,
    uint16 basisPoints,
    uint256[] memory minAmounts
  ) public returns (uint256[] memory amounts) {
    if (basisPoints <= 0 || basisPoints > MAX_BASIS_POINTS) {
      revert InvalidBasisPoints();
    }
    uint256 amountOfLp = IStableSwap(poolAddress).balanceOf(address(this));
    uint256 liquidityToRemove = (basisPoints * amountOfLp) / MAX_BASIS_POINTS;

    amounts = IStableSwap(poolAddress).remove_liquidity(
      liquidityToRemove,
      minAmounts
    );

    // revert if we haven't received anything back
    bool receivedAny;
    for (uint8 i = 0; i < amounts.length; ) {
      if (amounts[i] > 0) {
        receivedAny = true;
      }
      unchecked {
        ++i;
      }
    }
    if (!receivedAny) {
      revert LiquidityRemovalFailed(poolAddress, address(this));
    }

    // although this isn't the tokenAddress (poolAddress), lp_token is not public on all StableSwap implementations
    emit PreLiquidateInfo(poolAddress, amountOfLp, liquidityToRemove);

    return amounts;
  }

  function immediateRemovalAndGetTokenToSell(
    bytes calldata removalArgs
  ) public override returns (uint256 amountToSell, address tokenToSell) {
    CurveRemovalArgs memory request = abi.decode(
      removalArgs,
      (CurveRemovalArgs)
    );

    uint256[] memory amounts = immediateRemoval(
      request.poolAddress,
      request.basisPoints,
      request.minAmounts
    );

    uint8 numCoins = uint8(IStableSwap(request.poolAddress).N_COINS());
    for (uint8 i = 0; i < numCoins; ) {
      address coin = IStableSwap(request.poolAddress).coins(i);
      emit ReceivedTokenAmounts(amounts[i], coin);
      if (coin == request.tokenToSell) {
        amountToSell = amounts[i];
      }
      unchecked {
        ++i;
      }
    }

    return (amountToSell, request.tokenToSell);
  }
}
