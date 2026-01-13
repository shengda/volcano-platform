// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Multicall} from "@openzeppelin/contracts/utils/Multicall.sol";
import {IPolicy} from "../../interfaces/IPolicy.sol";
import {EditorManager} from "../EditorManager.sol";

abstract contract Policy is IPolicy, Multicall {
  address public immutable manager;

  constructor(address _manager) {
    manager = _manager;
  }

  modifier onlyManager() {
    require(msg.sender == manager, "Caller is not the manager");
    _;
  }

  function verifyIsGroupEditor(bytes32 groupId, address sender) internal view {
    if (!EditorManager(manager).isGroupEditor(sender, groupId)) {
      revert EditorManager.IsNotEditor(groupId, sender);
    }
  }
}
