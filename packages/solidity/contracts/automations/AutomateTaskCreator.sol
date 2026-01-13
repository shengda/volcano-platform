// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./AutomateReady.sol";
import "../lib/GelatoTypes.sol";

/**
 * @dev Inherit this contract to allow your smart contract
 * to be a task creator and create tasks.
 */
abstract contract AutomateTaskCreator is AutomateReady {
  constructor(address _automate) AutomateReady(_automate) {}

  function _createTask(
    address _execAddress,
    bytes memory _execDataOrSelector,
    GelatoTypes.ModuleData memory _moduleData,
    address _feeToken
  ) internal returns (bytes32) {
    return
      automate.createTask(
        _execAddress,
        _execDataOrSelector,
        _moduleData,
        _feeToken
      );
  }

  function _cancelTask(bytes32 _taskId) internal {
    automate.cancelTask(_taskId);
  }

  function _resolverModuleArg(
    address _resolverAddress,
    bytes memory _resolverData
  ) internal pure returns (bytes memory) {
    return abi.encode(_resolverAddress, _resolverData);
  }

  function _web3FunctionModuleArg(
    string memory _web3FunctionHash,
    bytes memory _web3FunctionArgsHex
  ) internal pure returns (bytes memory) {
    return abi.encode(_web3FunctionHash, _web3FunctionArgsHex);
  }
}
