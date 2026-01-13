// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Initializable} from "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import {OwnableUpgradeable} from "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";
import {SignatureValidatorLib} from "../lib/SignatureValidatorLib.sol";
import {SafeTypes} from "../lib/SafeTypes.sol";
import {ISafe} from "../interfaces/ISafe.sol";

contract IntentActionManager is Initializable, OwnableUpgradeable {
  event IntentActionComplete(
    address indexed safe,
    bytes32 indexed safeIntentHash
  );

  struct SafeIntent {
    address to;
    uint256 value;
    bytes data;
    SafeTypes.Operation operation;
    address safe; // which account we can execute on behalf of
    bytes32 nonce; // prevent replay attacks
    uint256 deadline; // prevent stale data
    uint16 maxExecutions;
  }

  error DeadlineExceeded(address safe, bytes32 nonce, uint256 deadline);
  error ActionAlreadyCompleted(bytes32 safeIntentHash);
  error IntentTransactionError();

  mapping(bytes32 safeIntentHash => uint16 numExecutions)
    public executionCounts;

  bytes32 internal constant DOMAIN_SEPARATOR_TYPEHASH =
    keccak256("EIP712Domain(uint256 chainId,address verifyingContract)");

  bytes32 internal constant SAFE_INTENT_TYPEHASH =
    keccak256(
      "SafeIntent(address to,uint256 value,bytes data,uint8 operation,address safe,uint16 maxExecutions,bytes32 nonce,uint256 deadline)"
    );

  function initialize(address _owner) public initializer {
    __Ownable_init(_owner);
  }

  // should be called as a delegatecall
  function enable(address moduleAddress) public {
    ISafe(address(this)).enableModule(moduleAddress);
  }

  function trigger(
    SafeIntent calldata safeIntent,
    bytes calldata ownerSignatures
  ) external onlyOwner {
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

    // then execute the txData
    bool success = ISafe(safeIntent.safe).execTransactionFromModule(
      safeIntent.to,
      safeIntent.value,
      safeIntent.data,
      safeIntent.operation
    );

    if (!success) {
      revert IntentTransactionError();
    }
    emit IntentActionComplete({
      safe: safeIntent.safe,
      safeIntentHash: safeIntentHash
    });
  }

  function _verifyDeadlineNotPassed(
    SafeIntent memory safeIntent
  ) internal view {
    if (block.timestamp > safeIntent.deadline) {
      revert DeadlineExceeded(
        safeIntent.safe,
        safeIntent.nonce,
        safeIntent.deadline
      );
    }
  }

  function _verifyActionNotExceedMaxExecs(
    bytes32 safeIntentHash,
    uint16 maxExecutions
  ) internal view {
    if (executionCounts[safeIntentHash] >= maxExecutions) {
      revert ActionAlreadyCompleted(safeIntentHash);
    }
  }

  function generateSafeIntentHash(
    SafeIntent calldata safeIntent
  ) public view returns (bytes32 safeIntentHash) {
    return _generateSafeIntentHash(safeIntent, address(this));
  }

  function _generateSafeIntentHash(
    SafeIntent calldata safeIntent,
    address verifyingContract
  ) internal view returns (bytes32 safeIntentHash) {
    bytes32 domainSeparator = keccak256(
      abi.encode(DOMAIN_SEPARATOR_TYPEHASH, block.chainid, verifyingContract)
    );
    bytes32 baseSafeIntentHash = keccak256(
      abi.encode(
        SAFE_INTENT_TYPEHASH,
        safeIntent.to,
        safeIntent.value,
        keccak256(safeIntent.data),
        safeIntent.operation,
        safeIntent.safe,
        safeIntent.maxExecutions,
        safeIntent.nonce,
        safeIntent.deadline
      )
    );

    safeIntentHash = keccak256(
      abi.encodePacked(
        bytes1(0x19),
        bytes1(0x01),
        domainSeparator,
        baseSafeIntentHash
      )
    );
  }
}
