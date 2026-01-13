// contracts/FunToken.sol
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract TestERC20 is ERC20 {
  constructor(
    address[] memory wallets,
    uint256[] memory amounts
  ) ERC20("TestToken", "TT") {
    require(
      wallets.length == amounts.length,
      "ERC20: wallets and amounts mismatch"
    );
    for (uint256 i = 0; i < wallets.length; i++) {
      _mint(wallets[i], amounts[i]);
      if (i == 10) {
        break;
      }
    }
  }
}
