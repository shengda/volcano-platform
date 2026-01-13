// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract TestCounter {
  uint256 public count;

  function get() public view returns (uint256) {
    return count;
  }

  function inc(uint256 amount) public payable {
    require(msg.value >= 1 ether, "Counter: insufficient ether");
    count += amount;
  }
}
