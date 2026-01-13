// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "../../interfaces/IPriceOracle.sol";
import "../../interfaces/IUniswapV2Pair.sol";
import "../../interfaces/IERC20.sol";

/**
 * Uniswap v2 oracle based on spot price instead of TWAP.
 */
contract UniswapV2PriceOracle is IPriceOracle {
  /**
   * Returns output amount of base asset in terms of quote asset.
   * @dev the ouput amount uses the decimals of the base asset. an output of 1e18 means 1 base asset = 1 quote asset.
   * Example:
   * When getting price for USDC/WETH, the getPrice function will return the amount of USDC output for every WETH.
   * Assume this scenario:
   * - baseAsset: USDC (decimal: 6)
   * - quoteAsset: WETH (decimal: 18)
   * - 1 WETH = 3500 USDC
   * - getPrice(USDC, WETH, ...) will return 3_500_000_000 (3500 ** 6, decimal of base asset USDC)
   * - getPrice(WETH, USDC, ...) will return 285_714_285_700_000 (0.0002857142857 ** 18, decimal of base asset WETH)
   */
  function getPrice(
    address _baseAsset,
    address _quoteAsset,
    bytes memory _pairBytes
  ) external view override returns (uint256) {
    address _pair = abi.decode(_pairBytes, (address));

    // make sure provided assets match token0 and token1 of pair
    _validateAssets(_baseAsset, _quoteAsset, _pair);

    (uint112 reserve0, uint112 reserve1, ) = IUniswapV2Pair(_pair)
      .getReserves();

    // Determine which reserve is for base asset and which is for quote asset
    (uint112 baseReserve, uint112 quoteReserve) = (_baseAsset < _quoteAsset)
      ? (reserve0, reserve1)
      : (reserve1, reserve0);
    // Ensure reserves are greater than zero to avoid division by zero errors
    require(baseReserve > 0, "Reserves must be greater than zero");

    uint256 quoteDecimals = IERC20(_quoteAsset).decimals();

    // Price calculation: amount of base asset per quote asset provided
    return
      (uint256(baseReserve) * (10 ** quoteDecimals)) / uint256(quoteReserve);
  }

  /**
   * Validates that the provided assets match the token0 and token1 of the pair.
   */
  function _validateAssets(
    address _baseAsset,
    address _quoteAsset,
    address _pair
  ) internal view {
    address token0 = IUniswapV2Pair(_pair).token0();
    address token1 = IUniswapV2Pair(_pair).token1();

    // sort base and quote asset
    (address _token0, address _token1) = _baseAsset < _quoteAsset
      ? (_baseAsset, _quoteAsset)
      : (_quoteAsset, _baseAsset);

    require(
      (_token0 == token0 && _token1 == token1),
      "Invalid assets for pair"
    );
  }
}
