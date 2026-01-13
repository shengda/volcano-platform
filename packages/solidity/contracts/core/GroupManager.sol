// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Initializable} from "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import {EditorManager} from "./EditorManager.sol";
import {GEBoolLib} from "../lib/GEBoolLib.sol";

contract GroupManager is Initializable, EditorManager {
  using GEBoolLib for GEBoolLib.Bool;
  uint16 public constant MAX_DELEGATES = type(uint16).max;

  // groupId => delegate => bool
  mapping(bytes32 => mapping(address => GEBoolLib.Bool)) public delegateGroups;

  // groupId => safe => bool
  mapping(bytes32 => mapping(address => GEBoolLib.Bool)) public safeGroupAccess;

  event AddedDelegateToGroup(bytes32 indexed groupId, address indexed delegate);
  event RemovedDelegateFromGroup(
    bytes32 indexed groupId,
    address indexed delegate
  );
  event AddedGroupToSafe(bytes32 indexed groupId, address indexed safe);
  event RemovedGroupFromSafe(bytes32 indexed groupId, address indexed safe);

  error GroupDoesNotExist(bytes32 groupId);
  error GroupHasNoSafeAccess(bytes32 groupId, address sender);
  error AddressNotInGroup(bytes32 groupId, address sender);
  error DelegatesTooLarge();

  function __GroupManager_init(address _owner) internal onlyInitializing {
    __EditorManager_init(_owner); // Initialize parent first
    __GroupManager_init_unchained(_owner);
  }

  function __GroupManager_init_unchained(
    address _owner
  ) internal onlyInitializing {
    // GroupManager specific initialization
  }

  /** Views */

  function isDelegateInGroup(
    bytes32 groupId,
    address delegate
  ) external view returns (bool) {
    return delegateGroups[groupId][delegate].isTrue();
  }

  /**
   * @notice Adds multiple delegates to a group
   * @dev Only the group editor can add delegates to the group. Adds each address in the `delegates` array as a delegate to the specified group.
   * @param groupId The unique identifier of the group
   * @param delegates An array of addresses to be added as delegates to the group
   */
  function addDelegatesToGroup(
    bytes32 groupId,
    address[] calldata delegates
  ) external whenNotPaused {
    _verifySenderIsGroupEditor(groupId, msg.sender);
    if (delegates.length >= MAX_DELEGATES) {
      revert DelegatesTooLarge();
    }
    uint16 delegatesLength = uint16(delegates.length);
    for (uint16 i = 0; i < delegatesLength; ) {
      _addDelegateToGroup(groupId, delegates[i]);
      unchecked {
        ++i;
      }
    }
  }

  /**
   * @notice Removes multiple delegates from a group
   * @dev Only the group editor can remove delegates from the group. Removes each address in the `delegates` array from the specified group.
   * @param groupId The unique identifier of the group
   * @param delegates An array of addresses to be removed as delegates from the group
   */
  function removeDelegatesFromGroup(
    bytes32 groupId,
    address[] calldata delegates
  ) external whenNotPaused {
    _verifySenderIsGroupEditor(groupId, msg.sender);
    uint256 delegatesLength = delegates.length;
    if (delegatesLength >= MAX_DELEGATES) {
      revert DelegatesTooLarge();
    }
    for (uint16 i = 0; i < delegatesLength; ) {
      _removeDelegateFromGroup(groupId, delegates[i]);
      unchecked {
        ++i;
      }
    }
  }

  /** Multicallable */

  /**
   * @notice Adds the caller's safe to a group
   * @dev Adds the caller’s safe to the specified group. Only callable by the safe itself
   * @param groupId The unique identifier of the group to which the safe is to be added
   */
  function addGroupToSafe(bytes32 groupId) external whenNotPaused {
    _addGroupToSafe(groupId, msg.sender);
  }

  /**
   * @notice Removes the caller's safe from a group
   * @dev Removes the caller’s safe from the specified group. Only callable by the safe itself
   * @param groupId The unique identifier of the group from which the safe is to be removed
   */
  function removeGroupFromSafe(bytes32 groupId) external whenNotPaused {
    _removeGroupFromSafe(groupId, msg.sender);
  }

  /** Internal */
  function _addDelegateToGroup(bytes32 groupId, address delegate) internal {
    delegateGroups[groupId][delegate] = GEBoolLib.Bool.True;
    emit AddedDelegateToGroup(groupId, delegate);
  }

  function _removeDelegateFromGroup(
    bytes32 groupId,
    address delegate
  ) internal {
    delegateGroups[groupId][delegate] = GEBoolLib.Bool.False;
    emit RemovedDelegateFromGroup(groupId, delegate);
  }

  function _addGroupToSafe(bytes32 groupId, address safe) internal {
    safeGroupAccess[groupId][safe] = GEBoolLib.Bool.True;
    emit AddedGroupToSafe(groupId, safe);
  }

  function _removeGroupFromSafe(bytes32 groupId, address safe) internal {
    safeGroupAccess[groupId][safe] = GEBoolLib.Bool.False;
    emit RemovedGroupFromSafe(groupId, safe);
  }

  function _verifyDelegateGroupInclusion(
    bytes32 groupId,
    address delegate
  ) internal view {
    if (delegateGroups[groupId][delegate].isFalse()) {
      revert AddressNotInGroup(groupId, delegate);
    }
  }

  function _verifyGroupHasSafeAccess(
    bytes32 groupId,
    address safe
  ) internal view {
    if (safeGroupAccess[groupId][safe].isTrue()) {
      return;
    }

    address groupEditor = editors[groupId];

    if (groupEditor == address(0)) {
      revert GroupHasNoSafeAccess(groupId, safe);
    }

    if (!isDelegatedEditor(safe, groupEditor)) {
      revert GroupHasNoSafeAccess(groupId, safe);
    }
  }
}
