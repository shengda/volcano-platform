// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {ITriggerResolver} from "../interfaces/ITriggerResolver.sol";

library TriggerResolverLib {
  enum Condition {
    LessThan,
    LessThanOrEqual,
    GreaterThan,
    GreaterThanOrEqual
  }

  enum LogicType {
    AND,
    OR,
    OPERAND
  }

  struct Operand {
    address resolver;
    bytes resolverArgs;
  }

  struct TriggerResolverNode {
    LogicType logicType;
    Operand operand; // Used only if type is OPERAND
    uint8[] childrenIndexes; // indicies of child nodes in the tree. Due to solidity restrictions on recursive structs
  }

  /**
   * @notice Recursively validates all conditions in a tree. The tree must be flatten as an array because Solidity does not support recursive struct.
   * Given a condition tree as follow:
   *
   *                         AND
   *   -----------------------|----------------------------
   *   |                      |                           |
   * Condition A              OR                          OR
   *                          |                           |
   *                   -------|-------              ------|------
   *                   |             |              |           |
   *              Condition B   Condition C    Condition D   Condition E
   *
   *
   * We must flatten the tree as an array of TriggerResolverNodes:
   * [
   *    { logicType: AND, childrenIndexes: [1, 2, 5] }, // (0)
   *    { ...condition A },                             // (1) <-- child of root(0)
   *    { logicType: OR, childrenIndexes: [3, 4] },     // (2) <-- child of root (0)
   *    { ...condition B },                             // (3)
   *    { ...condition C },                             // (4)
   *    { logicType: OR, childrenIndexes: [6, 7] },     // (5) <-- child of root (0)
   *    { ...condition D },                             // (6)
   *    { ...condition E }                              // (7)
   * ]
   * @dev Each call is a delegatecall, which executes in the context of the calling contract.
   * @param triggerResolverTree An array of TriggerResolverNodes that represents the tree of Trigger Resolvers to be validated.
   * @param indexAccess The index of the node to access in the tree
   */
  function _isValid(
    TriggerResolverNode[] calldata triggerResolverTree,
    uint8 indexAccess
  ) internal view returns (bool) {
    TriggerResolverNode memory node = triggerResolverTree[indexAccess];
    // Base case. Do the action
    if (node.logicType == LogicType.OPERAND) {
      return
        ITriggerResolver(node.operand.resolver).validate(
          node.operand.resolverArgs
        );
    } else if (node.logicType == LogicType.AND) {
      // For AND operations, if any child is false, return false immediately
      for (uint8 i = 0; i < node.childrenIndexes.length; ) {
        uint8 childrenAccessIndex = node.childrenIndexes[i];
        if (!_isValid(triggerResolverTree, childrenAccessIndex)) {
          return false; // Short-circuit AND
        }
        unchecked {
          ++i;
        }
      }
      return true; // All children are true
    } else {
      // For R operations, if any child is true we can return immediately
      for (uint8 i = 0; i < node.childrenIndexes.length; ) {
        uint8 childrenAccessIndex = node.childrenIndexes[i];
        if (_isValid(triggerResolverTree, childrenAccessIndex)) {
          return true; // Short-circuit AND
        }
        unchecked {
          ++i;
        }
      }
      return false; // All children are false
    }
  }

  function _checkTriggerCondition(
    uint256 currentValue,
    uint256 threshold,
    Condition condition
  ) internal pure returns (bool) {
    if (condition == Condition.LessThan) {
      return currentValue < threshold;
    } else if (condition == Condition.LessThanOrEqual) {
      return currentValue <= threshold;
    } else if (condition == Condition.GreaterThan) {
      return currentValue > threshold;
    } else if (condition == Condition.GreaterThanOrEqual) {
      return currentValue >= threshold;
    }

    revert("Unknown trigger condition");
  }
}
