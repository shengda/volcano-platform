// contracts/FunToken.sol
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract TestERC20ChangeDecimal is ERC20 {
  uint8 private _decimals = 18;

  constructor(
    address[] memory wallets,
    uint256[] memory amounts,
    string memory name,
    string memory symbol,
    uint8 decimalsOverride
  ) ERC20(name, symbol) {
    require(
      wallets.length == amounts.length,
      "ERC20: wallets and amounts mismatch"
    );
    _decimals = decimalsOverride;
    for (uint256 i = 0; i < wallets.length; i++) {
      _mint(wallets[i], amounts[i]);
      if (i == 10) {
        break;
      }
    }
  }

  function decimals() public view override returns (uint8) {
    return _decimals;
  }
}
