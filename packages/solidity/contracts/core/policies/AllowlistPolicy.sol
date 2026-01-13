// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Policy} from "./Policy.sol";
import {PolicyTypes} from "../../lib/PolicyTypes.sol";

contract AllowlistPolicy is Policy {
  uint8 immutable SELECTOR_LENGTH = 4;

  event AccessListSet(
    bytes32 indexed groupId,
    address indexed target,
    bytes32 indexed accesslistHash,
    PolicyTypes.FunctionAccess[] functionAccesses
  );

  constructor(address _manager) Policy(_manager) {}

  error AllowlistPolicyNotSorted(uint256 index);

  error AllowlistPolicyInvalidProof(bytes32 groupId, bytes proof);

  error AllowlistPolicyNotMatch(bytes32 groupId, bytes4 sig);

  error AllowlistPolicyTooManyAccesses();

  error AllowlistPolicyValueExceeded(
    bytes32 groupId,
    bytes4 sig,
    uint256 value,
    uint256 limit
  );

  uint8 public constant MAX_ACCESS_LIST_FUNCTIONS = type(uint8).max;

  mapping(bytes32 groupId => mapping(address target => bytes32 functionAccessesHash))
    public accesslist;

  function validatePolicyTx(
    PolicyTypes.ValidatePolicyTx calldata parameter
  ) external view override returns (PolicyTypes.PolicyOutput memory output) {
    bytes32 targetAccessList = accesslist[parameter.groupId][
      parameter.action.transaction.to
    ];

    if (
      targetAccessList == PolicyTypes.DEACTIVATED_VALUE ||
      targetAccessList == PolicyTypes.EMPTY
    ) {
      output.action = PolicyTypes.PolicyAction.Skipped;
      return output;
    }

    if (targetAccessList == PolicyTypes.ALLOW_ALL_VALUE) {
      output.action = PolicyTypes.PolicyAction.Allowed;
      return output;
    }

    if (keccak256(parameter.policyProof) != targetAccessList) {
      revert AllowlistPolicyInvalidProof(
        parameter.groupId,
        parameter.policyProof
      );
    }

    bytes4 funcSelector;

    if (parameter.action.transaction.data.length >= SELECTOR_LENGTH) {
      funcSelector = bytes4(
        parameter.action.transaction.data[:SELECTOR_LENGTH]
      );
    }

    PolicyTypes.FunctionAccess[] memory functionAccesses = abi.decode(
      parameter.policyProof,
      (PolicyTypes.FunctionAccess[])
    );

    if (functionAccesses.length >= MAX_ACCESS_LIST_FUNCTIONS) {
      revert AllowlistPolicyTooManyAccesses();
    }
    uint8 functionAccessesLength = uint8(functionAccesses.length);
    for (uint8 i = 0; i < functionAccessesLength; ) {
      if (
        functionAccesses[i].sig == funcSelector &&
        functionAccesses[i].operation == parameter.action.transaction.operation
      ) {
        if (
          parameter.action.transaction.value <= functionAccesses[i].valueLimit
        ) {
          output.action = PolicyTypes.PolicyAction.Allowed;
          output.approvals = functionAccesses[i].approvals;
          return output;
        }
        revert AllowlistPolicyValueExceeded(
          parameter.groupId,
          funcSelector,
          parameter.action.transaction.value,
          functionAccesses[i].valueLimit
        );
      }
      unchecked {
        ++i;
      }
    }

    revert AllowlistPolicyNotMatch(parameter.groupId, funcSelector);
  }

  /**
   * @notice Sets the access list for a specific safe and group combination
   * @dev Sets a list of allowed function calls for a given target address in the context of a specific safe and group. Only the group editor can set or modify the access list.
   * @param groupId The unique identifier of the group for which the access list is being set
   * @param target The target address for which the access list applies
   * @param functionAccesses An array of `FunctionAccess` structs defining the accessible functions and their value limits
   */
  function setAccessList(
    bytes32 groupId,
    address target,
    PolicyTypes.FunctionAccess[] calldata functionAccesses
  ) external {
    verifyIsGroupEditor(groupId, msg.sender);
    if (functionAccesses.length == 0) {
      accesslist[groupId][target] = PolicyTypes.DEACTIVATED_VALUE;
      emit AccessListSet(
        groupId,
        target,
        PolicyTypes.DEACTIVATED_VALUE,
        functionAccesses
      );
      return;
    }

    uint32 last = 0;
    if (functionAccesses.length >= MAX_ACCESS_LIST_FUNCTIONS) {
      revert AllowlistPolicyTooManyAccesses();
    }
    uint8 functionAccessesLength = uint8(functionAccesses.length);
    for (uint8 i = 0; i < functionAccessesLength; ) {
      if (uint32(functionAccesses[i].sig) < last) {
        revert AllowlistPolicyNotSorted(i);
      }
      last = uint32(functionAccesses[i].sig);
      unchecked {
        ++i;
      }
    }

    bytes32 accesslistHash = keccak256(abi.encode(functionAccesses));
    accesslist[groupId][target] = accesslistHash;

    emit AccessListSet(groupId, target, accesslistHash, functionAccesses);
  }

  /**
   * @notice Sets the contract access for a specific safe and group combination
   * @dev Sets if calls for a given target address are allowed in the context of a specific safe and group. Only the group editor can set or modify the access list.
   * @param groupId The unique identifier of the group for which the access list is being set
   * @param target The target address for which the access list applies
   * @param allowed If access to the target is allowed
   */
  function setContractAccess(
    bytes32 groupId,
    address target,
    bool allowed
  ) external {
    verifyIsGroupEditor(groupId, msg.sender);
    if (allowed) {
      accesslist[groupId][target] = PolicyTypes.ALLOW_ALL_VALUE;
      emit AccessListSet(
        groupId,
        target,
        PolicyTypes.ALLOW_ALL_VALUE,
        new PolicyTypes.FunctionAccess[](0)
      );
    } else {
      accesslist[groupId][target] = PolicyTypes.DEACTIVATED_VALUE;
      emit AccessListSet(
        groupId,
        target,
        PolicyTypes.DEACTIVATED_VALUE,
        new PolicyTypes.FunctionAccess[](0)
      );
    }
  }
}
