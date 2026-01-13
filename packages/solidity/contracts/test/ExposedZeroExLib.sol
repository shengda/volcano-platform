// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import {ZeroExLib} from "../lib/ZeroExLib.sol";

library ExposedZeroExLib {
  function getZeroExSwapData(
    bytes calldata zeroExData,
    uint256 value
  ) public pure returns (ZeroExLib.ZeroExSwapData memory data) {
    bytes4 selector = bytes4(zeroExData);
    (, data) = ZeroExLib._getZeroExSwapData(selector, zeroExData, value);
  }
}
