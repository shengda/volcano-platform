// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "../../interfaces/IPriceOracle.sol";
import {ITriggerResolver} from "../../interfaces/ITriggerResolver.sol";
import "../../lib/TriggerResolverLib.sol";

/**
 * Trigger resolver that based on prices.
 */
contract PriceTriggerResolver is ITriggerResolver {
  struct PriceTrigger {
    address baseAsset;
    address quoteAsset;
    address oracle;
    uint256 threshold;
    TriggerResolverLib.Condition condition;
    bytes additionalArgs;
  }

  function validate(
    bytes calldata _triggerArgs
  ) external view override returns (bool) {
    PriceTrigger[] memory triggers = abi.decode(_triggerArgs, (PriceTrigger[]));
    return this.checkPriceTriggers(triggers);
  }

  function checkPriceTriggers(
    PriceTrigger[] calldata triggers
  ) public view returns (bool) {
    uint256 length = triggers.length;
    for (uint256 i = 0; i < length; ) {
      if (!_checkPriceTrigger(triggers[i])) {
        return false;
      }
      unchecked {
        ++i;
      }
    }
    return true;
  }

  function _checkPriceTrigger(
    PriceTrigger calldata _trigger
  ) internal view returns (bool) {
    uint256 price = IPriceOracle(_trigger.oracle).getPrice(
      _trigger.baseAsset,
      _trigger.quoteAsset,
      _trigger.additionalArgs
    );

    return
      TriggerResolverLib._checkTriggerCondition(
        price,
        _trigger.threshold,
        _trigger.condition
      );
  }
}
