// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IStableSwap {
  function N_COINS() external view returns (uint256);
  function totalSupply() external view returns (uint256);

  // StableSwap.exchange_underlying(i: int128, j: int128, dx: uint256, min_dy: uint256)→ uint256
  function coins(uint256 i) external view returns (address);
  function add_liquidity(
    uint256[] memory _amounts,
    uint256 _min_mint_amount
  ) external returns (uint256);
  function remove_liquidity(
    uint256 _amount,
    uint256[] memory _min_amounts
  ) external returns (uint256[] memory);

  function remove_liquidity_one_coin(
    uint256 _token_amount,
    int128 i,
    uint256 _min_amount
  ) external returns (uint256);

  function lp_token() external view returns (address);
  function balanceOf(address arg0) external view returns (uint256);
}
