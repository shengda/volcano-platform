// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

library SafeTypes {
  enum Operation {
    Call,
    DelegateCall
  }

  struct Tx {
    address to;
    bytes data;
    uint256 value;
    Operation operation;
  }
}
