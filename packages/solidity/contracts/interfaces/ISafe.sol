// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import {SafeTypes} from "../lib/SafeTypes.sol";

interface ISafe {
  /// @dev Allows a Module to execute a Safe transaction without any further confirmations.
  /// @param to Destination address of module transaction.
  /// @param value Ether value of module transaction.
  /// @param data Data payload of module transaction.
  /// @param operation Operation type of module transaction.
  function execTransactionFromModule(
    address to,
    uint256 value,
    bytes calldata data,
    SafeTypes.Operation operation
  ) external returns (bool success);

  /// @dev Allows a Module to execute a Safe transaction without any further confirmations and return data
  /// @param to Destination address of module transaction.
  /// @param value Ether value of module transaction.
  /// @param data Data payload of module transaction.
  /// @param operation Operation type of module transaction.
  function execTransactionFromModuleReturnData(
    address to,
    uint256 value,
    bytes memory data,
    SafeTypes.Operation operation
  ) external returns (bool success, bytes memory returnData);

  function getThreshold() external view returns (uint256);

  function enableModule(address module) external;

  function isOwner(address owner) external view returns (bool);
}
