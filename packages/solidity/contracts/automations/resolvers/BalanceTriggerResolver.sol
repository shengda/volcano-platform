// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "../../interfaces/IERC20.sol";
import {ITriggerResolver} from "../../interfaces/ITriggerResolver.sol";
import "../../lib/TriggerResolverLib.sol";
import {PolicyTypes} from "../../lib/PolicyTypes.sol";

contract BalanceTriggerResolver is ITriggerResolver {
  struct BalanceTrigger {
    address target;
    address token;
    uint256 threshold;
    TriggerResolverLib.Condition condition;
  }

  function validate(
    bytes calldata _triggerArgs
  ) external view override returns (bool) {
    BalanceTrigger[] memory triggers = abi.decode(
      _triggerArgs,
      (BalanceTrigger[])
    );
    return this.checkBalanceTriggers(triggers);
  }

  function checkBalanceTriggers(
    BalanceTrigger[] calldata triggers
  ) public view returns (bool) {
    uint256 length = triggers.length;
    for (uint256 i = 0; i < length; ) {
      if (!_checkBalanceTrigger(triggers[i])) {
        return false;
      }
      unchecked {
        ++i;
      }
    }
    return true;
  }

  function _checkBalanceTrigger(
    BalanceTrigger calldata _trigger
  ) internal view returns (bool) {
    uint256 balance = _trigger.token == PolicyTypes.ETH
      ? _trigger.target.balance
      : IERC20(_trigger.token).balanceOf(_trigger.target);

    return
      TriggerResolverLib._checkTriggerCondition(
        balance,
        _trigger.threshold,
        _trigger.condition
      );
  }
}
