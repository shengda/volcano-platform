// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {PolicyTypes} from "./PolicyTypes.sol";
import {SafeTypes} from "./SafeTypes.sol";
import {ISafe} from "../interfaces/ISafe.sol";

library SignatureValidatorLib {
  bytes32 internal constant DOMAIN_SEPARATOR_TYPEHASH =
    keccak256("EIP712Domain(uint256 chainId,address verifyingContract)");

  bytes32 internal constant DELEGATE_TX_TYPEHASH =
    keccak256(
      "DelegateTx(address safe,address delegate,bytes32 groupId,address to,uint256 value,bytes data,uint8 operation,uint256 transactionIndex)"
    );

  /**
   * @dev Generates the transfer hash that should be signed to authorize a delegate transaction
   */
  function _generateDelegateTxHashData(
    address safe,
    address delegate,
    bytes32 groupId,
    PolicyTypes.Action calldata action,
    address verifyingContract
  ) internal view returns (bytes memory delegateTxData) {
    bytes32 domainSeparator = keccak256(
      abi.encode(DOMAIN_SEPARATOR_TYPEHASH, block.chainid, verifyingContract)
    );
    bytes32 baseDelegateTxHash = keccak256(
      abi.encode(
        DELEGATE_TX_TYPEHASH,
        safe,
        delegate,
        groupId,
        action.transaction.to,
        action.transaction.value,
        keccak256(action.transaction.data),
        action.transaction.operation,
        action.transactionIndex
      )
    );

    // EIP-712 Typed Data hashing https://eips.ethereum.org/EIPS/eip-712
    delegateTxData = abi.encodePacked(
      bytes1(0x19),
      bytes1(0x01),
      domainSeparator,
      baseDelegateTxHash
    );
  }

  function _generateDelegateTxHash(
    address safe,
    address delegate,
    bytes32 groupId,
    PolicyTypes.Action calldata action,
    address verifyingContract
  ) internal view returns (bytes32 delegateTxHash) {
    // EIP-712 Typed Data hashing https://eips.ethereum.org/EIPS/eip-712
    delegateTxHash = keccak256(
      _generateDelegateTxHashData(
        safe,
        delegate,
        groupId,
        action,
        verifyingContract
      )
    );
  }

  function _validateDelegateSignature(
    address delegate,
    bytes32 delegateTxHash,
    bytes calldata signature
  ) internal pure {
    require(delegate != address(0), "SignatureValidator: Invalid delegate");
    address signer;
    (bytes32 r, bytes32 s, uint8 v) = splitSignature(signature);
    // If v is 0 then it is a contract signature
    if (v == 0) {
      revert(
        "SignatureValidator: Contract signatures are not supported by this module"
      );
    } else if (v > 30) {
      signer = ecrecover(
        keccak256(
          abi.encodePacked("\x19Ethereum Signed Message:\n32", delegateTxHash)
        ),
        v - 4,
        r,
        s
      );
    } else {
      // Use ecrecover with the messageHash for EOA signatures
      signer = ecrecover(delegateTxHash, v, r, s);
    }
    require(signer == delegate, "SignatureValidator: Invalid signature");
  }

  function _validateAutomationSignature(
    address automationSigner,
    bytes32 automationHash,
    SafeTypes.Tx calldata transaction,
    bytes calldata signature
  ) internal pure {
    require(
      automationSigner != address(0),
      "SignatureValidator: Invalid automation signer"
    );
    address signer;
    bytes32 message = keccak256(abi.encode(automationHash, transaction));
    (bytes32 r, bytes32 s, uint8 v) = splitSignature(signature);
    // If v is 0 then it is a contract signature
    if (v == 0) {
      revert(
        "SignatureValidator: Contract signatures are not supported by this module"
      );
    } else if (v > 30) {
      signer = ecrecover(
        keccak256(
          abi.encodePacked("\x19Ethereum Signed Message:\n32", message)
        ),
        v - 4,
        r,
        s
      );
    } else {
      // Use ecrecover with the messageHash for EOA signatures
      signer = ecrecover(message, v, r, s);
    }
    require(
      signer == automationSigner,
      "SignatureValidator: Invalid signature"
    );
  }

  function _validateOwnerSignatures(
    address safe,
    uint8 approvalThreshold,
    bytes32 delegateTxHash,
    bytes calldata signatures
  ) internal view {
    require(
      signatures.length >= approvalThreshold * 65,
      "SignatureValidator: signatures.length >= approvalThreshold * 65"
    );
    address lastOwner = address(0);
    address currentOwner;
    uint8 v;
    bytes32 r;
    bytes32 s;
    uint256 i;
    for (i = 0; i < approvalThreshold; i++) {
      (v, r, s) = splitSignatureAtPos(signatures, i);
      // If v is 0 then it is a contract signature
      if (v == 0) {
        revert("Contract signatures are not supported by this module");
      } else if (v == 1) {
        // If v is 1 we also use msg.sender, this is so that we are compatible to the GnosisSafe signature scheme
        currentOwner = msg.sender;
      } else if (v > 30) {
        // To support eth_sign and similar we adjust v and hash the transferHashData with the Ethereum message prefix before applying ecrecover
        currentOwner = ecrecover(
          keccak256(
            abi.encodePacked("\x19Ethereum Signed Message:\n32", delegateTxHash)
          ),
          v - 4,
          r,
          s
        );
      } else {
        // Use ecrecover with the messageHash for EOA signatures
        currentOwner = ecrecover(delegateTxHash, v, r, s);
      }
      // 0 for the recovered owner indicates that an error happened.
      require(
        ISafe(safe).isOwner(currentOwner) &&
          currentOwner > lastOwner && // the signatures have to be passed in alphabetic order. This seems to be the most
          // gas efficient way to do this, otherwise we would need to store an array.
          currentOwner != address(0),
        "SignatureValidator: Signature invalid"
      );
      lastOwner = currentOwner;
    }
  }

  function splitSignature(
    bytes memory sig
  ) internal pure returns (bytes32 r, bytes32 s, uint8 v) {
    require(sig.length == 65, "invalid signature length");

    assembly {
      /*
        First 32 bytes stores the length of the signature

        add(sig, 32) = pointer of sig + 32
        effectively, skips first 32 bytes of signature

        mload(p) loads next 32 bytes starting at the memory address p into memory
        */

      // first 32 bytes, after the length prefix
      r := mload(add(sig, 32))
      // second 32 bytes
      s := mload(add(sig, 64))
      // final byte (first byte of the next 32 bytes)
      v := byte(0, mload(add(sig, 96)))
    }

    // implicitly return (r, s, v)
  }

  function splitSignatureAtPos(
    bytes memory signatures,
    uint256 pos
  ) internal pure returns (uint8 v, bytes32 r, bytes32 s) {
    // solhint-disable-next-line no-inline-assembly
    /// @solidity memory-safe-assembly
    assembly {
      let signaturePos := mul(0x41, pos)
      r := mload(add(signatures, add(signaturePos, 0x20)))
      s := mload(add(signatures, add(signaturePos, 0x40)))
      v := byte(0, mload(add(signatures, add(signaturePos, 0x60))))
    }
  }
}
