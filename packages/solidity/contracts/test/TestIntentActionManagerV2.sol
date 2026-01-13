// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {SignatureValidatorLib} from "../lib/SignatureValidatorLib.sol";
import {TestIntentActionManager} from "./TestIntentActionManager.sol";
import {ISafe} from "../interfaces/ISafe.sol";

contract TestIntentActionManagerV2 is TestIntentActionManager {
  // Add a new event to demonstrate new functionality
  event IntentActionCompleteV2(
    address indexed safe,
    bytes32 indexed safeIntentHash,
    uint16 executionCount
  );

  // Override the trigger function to emit the new event
  function triggerWrapper(
    SafeIntent calldata safeIntent,
    bytes calldata ownerSignatures
  ) external override onlyOwner {
    bytes32 safeIntentHash = generateSafeIntentHash(safeIntent);
    _verifyActionNotExceedMaxExecs(safeIntentHash, safeIntent.maxExecutions);
    _verifyDeadlineNotPassed(safeIntent);

    SignatureValidatorLib._validateOwnerSignatures(
      safeIntent.safe,
      uint8(ISafe(safeIntent.safe).getThreshold()),
      safeIntentHash,
      ownerSignatures
    );

    executionCounts[safeIntentHash]++;

    bool success = ISafe(safeIntent.safe).execTransactionFromModule(
      safeIntent.to,
      safeIntent.value,
      safeIntent.data,
      safeIntent.operation
    );

    if (!success) {
      revert IntentTransactionError();
    }

    // Emit both events
    emit IntentActionComplete({
      safe: safeIntent.safe,
      safeIntentHash: safeIntentHash
    });
    emit IntentActionCompleteV2({
      safe: safeIntent.safe,
      safeIntentHash: safeIntentHash,
      executionCount: executionCounts[safeIntentHash]
    });
  }
}
