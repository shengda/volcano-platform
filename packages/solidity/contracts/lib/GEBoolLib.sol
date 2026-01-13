// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title A library for handling storage optimized boolean values with three states: Undefined, True, and False.
 */
library GEBoolLib {
  /**
   * @dev Enum representing boolean values with an additional undefined state.
   * - Undefined: Default value, representing an undefined or uninitialized state.
   * - True: Represents a boolean true.
   * - False: Represents a boolean false.
   */
  enum Bool {
    Undefined,
    True,
    False
  }

  /**
   * @notice Determines if the provided Bool value is True.
   * @dev Compares the provided Bool value against the True enum value.
   * @param data The Bool value to be checked.
   * @return A boolean indicating whether the provided Bool value is True.
   */
  function isTrue(Bool data) internal pure returns (bool) {
    return data == Bool.True;
  }

  function isFalse(Bool data) internal pure returns (bool) {
    return data != Bool.True;
  }
}
