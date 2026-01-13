// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {ITriggerResolver} from "../../interfaces/ITriggerResolver.sol";

contract GasPriceTriggerResolver is ITriggerResolver {
  function validate(
    bytes calldata _triggerArgs
  ) external view override returns (bool) {
    uint256 maxGasPrice = abi.decode(_triggerArgs, (uint256));
    return this.checkGasPriceTrigger(maxGasPrice);
  }

  function checkGasPriceTrigger(
    uint256 _maxGasPrice
  ) public view returns (bool) {
    return block.basefee <= _maxGasPrice;
  }
}
