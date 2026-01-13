// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

/**
 * Interface of price oracles.
 */
interface IPriceOracle {
  /**
   * Returns the price between base asset and quote asset in WAD.
   */
  function getPrice(
    address baseAsset,
    address quoteAsset,
    bytes memory additionalArgs
  ) external view returns (uint256);
}
