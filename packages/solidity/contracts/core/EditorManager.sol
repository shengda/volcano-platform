// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Initializable} from "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import {GEBoolLib} from "../lib/GEBoolLib.sol";
import {PausableUpgradeable} from "@openzeppelin/contracts-upgradeable/utils/PausableUpgradeable.sol";
import {OwnableUpgradeable} from "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";

contract EditorManager is
  Initializable,
  OwnableUpgradeable,
  PausableUpgradeable
{
  using GEBoolLib for GEBoolLib.Bool;
  // groupId => editorAddress
  mapping(bytes32 => address) public editors;

  // safeAddress => editor
  mapping(address => mapping(address => GEBoolLib.Bool))
    public safeEditorDelegate;

  event EditorSet(bytes32 indexed groupId, address indexed editor);
  event EditorDelegateAdded(address indexed safe, address indexed editor);
  event EditorDelegateRemoved(address indexed safe, address indexed editor);

  error EditorAlreadyInitialized(bytes32 groupId);
  error IsNotEditor(bytes32 groupId, address sender);
  error EditorIsZeroAddress(bytes32 groupId);

  /// @custom:oz-upgrades-unsafe-allow constructor
  constructor() {
    _disableInitializers();
  }

  function __EditorManager_init(address _owner) internal onlyInitializing {
    __EditorManager_init_unchained(_owner);
  }

  function __EditorManager_init_unchained(
    address _owner
  ) internal onlyInitializing {
    __Ownable_init(_owner);
    __Pausable_init();
  }

  // enable pausing of the contract (for freezes in case of a hack)
  function pause() external whenNotPaused onlyOwner {
    _pause();
  }

  function unpause() external whenPaused onlyOwner {
    _unpause();
  }

  /** Views */

  function isGroupEditor(
    address sender,
    bytes32 groupId
  ) public view returns (bool) {
    return editors[groupId] == sender;
  }

  function isDelegatedEditor(
    address safe,
    address editor
  ) public view returns (bool) {
    return safeEditorDelegate[safe][editor].isTrue();
  }

  /**
   * @notice Initializes the caller as the editor for a given group
   * @param groupId The unique identifier of the group
   */
  function initializeEditor(bytes32 groupId) external whenNotPaused {
    if (editors[groupId] != address(0))
      revert EditorAlreadyInitialized(groupId);

    _setEditor(groupId, msg.sender);
  }

  /**
   * @notice Transfers the editor role of a group to a new address
   * @param groupId The unique identifier of the group to transfer editorship of
   * @param editor The address to be set as the new editor of the group
   */

  function transferEditor(
    bytes32 groupId,
    address editor
  ) external whenNotPaused {
    _verifySenderIsGroupEditor(groupId, msg.sender);
    _setEditor(groupId, editor);
  }

  /** Multicallable */

  /**
   * @notice Adds an editor delegate for the caller's safe
   * @dev Delegates editor privileges to the specified address for the caller's safe
   * @param editor The address of the editor to delegate
   */
  function addEditorDelegate(address editor) external whenNotPaused {
    _addEditorDelegate(msg.sender, editor);
  }

  /**
   * @notice Removes an editor delegate from the caller's safe
   * @dev Revokes the delegated editor privileges from the specified address for the caller's safe
   * @param editor The address of the editor to remove from delegation
   */
  function removeEditorDelegate(address editor) external whenNotPaused {
    _removeEditorDelegate(msg.sender, editor);
  }

  function _addEditorDelegate(address safe, address editor) internal {
    safeEditorDelegate[safe][editor] = GEBoolLib.Bool.True;
    emit EditorDelegateAdded(safe, editor);
  }

  function _removeEditorDelegate(address safe, address editor) internal {
    safeEditorDelegate[safe][editor] = GEBoolLib.Bool.False;
    emit EditorDelegateRemoved(safe, editor);
  }

  function _setEditor(bytes32 groupId, address editor) internal {
    if (editor == address(0)) {
      revert EditorIsZeroAddress(groupId);
    }
    editors[groupId] = editor;
    emit EditorSet(groupId, editor);
  }

  function _verifySenderIsGroupEditor(
    bytes32 groupId,
    address sender
  ) internal view {
    if (!isGroupEditor(sender, groupId)) {
      revert IsNotEditor(groupId, sender);
    }
  }
}
