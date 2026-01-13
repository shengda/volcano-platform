// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

interface ITriggerResolver {
  /**
   * @notice Defines the conditions to trigger the execution of an automation
   * @param triggerArgs Data proving arguments for the trigger
   * @return True if the conditions are met for execution
   */
  function validate(bytes calldata triggerArgs) external view returns (bool);
}
