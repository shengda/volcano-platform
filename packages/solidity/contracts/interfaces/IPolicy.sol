// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

import {SafeTypes} from "../lib/SafeTypes.sol";
import {PolicyTypes} from "../lib/PolicyTypes.sol";

interface IPolicy {
  /**
   * @notice Validates a transaction against a policy. This should only be callable by the PolicyManager contract
   * @dev Checks if the transaction complies with the policy defined in the policy proof for the specified group and safe. The policy includes specific function accesses and value limits.
   * @param parameter - Contains all possible fields and values needed to verify the transaction
   * @return output Policy validation output
   */
  function validatePolicyTx(
    PolicyTypes.ValidatePolicyTx calldata parameter
  ) external returns (PolicyTypes.PolicyOutput memory output);
}
