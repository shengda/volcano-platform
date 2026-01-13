// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import {MultiSendDecoderLib} from "../lib/MultiSendDecoderLib.sol";

library ExposedTestMultiSendDecoderLib {
  function decodeTransactions(
    bytes calldata transactions,
    uint8 numberOfTransactions
  ) public pure returns (MultiSendDecoderLib.MultiSendSingleDecoded[] memory) {
    return
      MultiSendDecoderLib._decodeTransactions(
        transactions,
        numberOfTransactions
      );
  }
}
