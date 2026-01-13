// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {BytesLib} from "./BytesLib.sol";
import {PolicyTypes} from "./PolicyTypes.sol";

library ZeroExLib {
  uint256 private constant SINGLE_HOP_PATH_SIZE = 20 + 3 + 20;
  struct ZeroExSwapData {
    address inputToken;
    address outputToken;
    uint256 inputTokenAmount;
  }

  function _decodeFirstPoolInfoFromPath(
    bytes memory encodedPath
  ) private pure returns (address inputToken, uint24 fee, address outputToken) {
    require(
      encodedPath.length >= SINGLE_HOP_PATH_SIZE,
      "UniswapV3Feature/BAD_PATH_ENCODING"
    );
    assembly {
      let p := add(encodedPath, 32)
      inputToken := shr(96, mload(p))
      p := add(p, 20)
      fee := shr(232, mload(p))
      p := add(p, 3)
      outputToken := shr(96, mload(p))
    }
  }

  function _getZeroExSwapData(
    bytes4 selector,
    bytes memory zeroExData,
    uint256 value
  ) internal pure returns (bool skipped, ZeroExSwapData memory data) {
    if (selector == 0x415565b0) {
      /// transformERC20
      // https://docs.0xprotocol.org/en/latest/advanced/erc20_transformations.html
      // ETH is represented as 0xeee.... for both input and output tokens.
      (address inputToken, address outputToken, uint256 inputTokenAmount) = abi
        .decode(
          BytesLib.slice(zeroExData, 4, zeroExData.length - 4),
          (address, address, uint256)
        );
      return (false, ZeroExSwapData(inputToken, outputToken, inputTokenAmount));
    } else if (selector == 0xd9627aa4) {
      // sellToUniswap
      // https://docs.0xprotocol.org/en/latest/advanced/uniswap.html
      (address[] memory tokens, uint256 sellAmount) = abi.decode(
        BytesLib.slice(zeroExData, 4, zeroExData.length - 4),
        (address[], uint256)
      );
      return (
        false,
        ZeroExSwapData(tokens[0], tokens[tokens.length - 1], sellAmount)
      );
    } else if (selector == 0x3598d8ab) {
      // sellEthForTokenToUniswapV3 https://etherscan.io/tx/0x9a8d2ee4e3b7ba67ec23ee86f55ed12e80c2ac17698f903cfcabfeb4743e3e72
      (bytes memory encodedPath, ) = abi.decode(
        BytesLib.slice(zeroExData, 4, zeroExData.length - 4),
        (bytes, uint256)
      );
      (, , address outputToken) = _decodeFirstPoolInfoFromPath(encodedPath);
      //
      return (false, ZeroExSwapData(PolicyTypes.ETH, outputToken, value));
    } else if (selector == 0x6af479b2) {
      // sellTokenForTokenToUniswapV3 https://etherscan.io/tx/0x3373ab1428e3ed01d7179676b906bb7c155bd1f07b4e4c3952648eae0b195db7
      (bytes memory encodedPath, uint256 sellAmount) = abi.decode(
        BytesLib.slice(zeroExData, 4, zeroExData.length - 4),
        (bytes, uint256)
      );
      (
        address inputToken,
        ,
        address outputToken
      ) = _decodeFirstPoolInfoFromPath(encodedPath);
      return (false, ZeroExSwapData(inputToken, outputToken, sellAmount));
    } else if (selector == 0x803ba26d) {
      // sellTokenForEthToUniswapV3 https://etherscan.io/tx/0x68c1c5eaad2cfde2e2f10c219459c1f592987d01e509142dbd286c8143d3a984
      (bytes memory encodedPath, uint256 sellAmount) = abi.decode(
        BytesLib.slice(zeroExData, 4, zeroExData.length - 4),
        (bytes, uint256)
      );
      (address inputToken, , ) = _decodeFirstPoolInfoFromPath(encodedPath);
      return (false, ZeroExSwapData(inputToken, PolicyTypes.ETH, sellAmount));
    } else if (selector == 0xc43c9ef6) {
      // sellToPancakeSwap
      (address[] memory tokens, uint256 sellAmount) = abi.decode(
        BytesLib.slice(zeroExData, 4, zeroExData.length - 4),
        (address[], uint256)
      );
      return (
        false,
        ZeroExSwapData(tokens[0], tokens[tokens.length - 1], sellAmount)
      );
    } else if (selector == 0xf7fcd384) {
      // sellToLiquidityProvider https://etherscan.io/tx/0xa1a9273b0512cff80e2888da8a1aee6b1638c1822a98d34307de6ab6605f2556
      // https://docs.0xprotocol.org/en/latest/advanced/plp.html#trading-with-a-liquidity-provider
      (address inputToken, address outputToken, , , uint256 sellAmount) = abi
        .decode(
          BytesLib.slice(zeroExData, 4, zeroExData.length - 4),
          (address, address, address, address, uint256)
        );
      return (false, ZeroExSwapData(inputToken, outputToken, sellAmount));
    }

    return (true, data);
  }
}
