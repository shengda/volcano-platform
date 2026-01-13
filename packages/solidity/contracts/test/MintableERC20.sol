// contracts/FunToken.sol
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import {TestERC20ChangeDecimal} from "./TestERC20ChangeDecimal.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

contract MintableERC20 is TestERC20ChangeDecimal, Ownable {
  uint8 private _decimals = 18;

  constructor(
    address[] memory wallets,
    uint256[] memory amounts,
    string memory name,
    string memory symbol,
    uint8 decimalsOverride,
    address owner
  )
    TestERC20ChangeDecimal(wallets, amounts, name, symbol, decimalsOverride)
    Ownable(owner)
  {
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

  function mint(address account, uint256 value) public onlyOwner {
    if (account == address(0)) {
      revert ERC20InvalidReceiver(address(0));
    }
    _update(address(0), account, value);
  }
}
