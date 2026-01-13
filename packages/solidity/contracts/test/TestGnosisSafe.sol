// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@gnosis.pm/safe-contracts/contracts/GnosisSafe.sol";

contract TestGnosisSafe is GnosisSafe {
  event Response(bool success, bytes data);

  function execArbitraryTransaction(
    address payable to,
    uint256 value,
    bytes calldata data,
    uint8 operation
  ) external returns (bool success) {
    if (operation == 1) {
      (success, ) = to.delegatecall(data);
      require(success, "delegatecall failed");
    } else {
      (success, ) = to.call{value: value}(data);
      require(success, "call failed");
    }
  }
}
