// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "../lib/SafeTypes.sol";
import {AutomateTaskCreator} from "./AutomateTaskCreator.sol";
import {ISafe} from "../interfaces/ISafe.sol";
import {IMultiSend} from "../interfaces/IMultiSend.sol";

abstract contract GelatoSafeModule is AutomateTaskCreator {
  string public constant NAME = "Gelato Safe Module";
  string public constant VERSION = "0.1.0";

  address private constant MULTISEND =
    0xA238CBeb142c10Ef7Ad8442C6D1f9E89e07e7761;

  bytes32 public constant DOMAIN_SEPARATOR_TYPEHASH =
    keccak256("EIP712Domain(uint256 chainId,address verifyingContract)");

  address public immutable moduleAddress;
  bytes32 public immutable domainSeparator;

  constructor(address _automate) AutomateTaskCreator(_automate) {
    moduleAddress = address(this);
    domainSeparator = keccak256(
      abi.encode(DOMAIN_SEPARATOR_TYPEHASH, block.chainid, this)
    );
  }

  function enable() public {
    ISafe(address(this)).enableModule(moduleAddress);
  }

  function getExecTx(
    SafeTypes.Tx[] calldata _txs
  ) public pure returns (SafeTypes.Tx memory execTx) {
    if (_txs.length > 1) {
      bytes memory multiSendData;

      uint256 txsLength = _txs.length;
      for (uint256 i; i < txsLength; ) {
        // Multisends get encoded as follows: "uint8", "address", "uint256", "uint256", "bytes"],
        SafeTypes.Tx memory memTx = _txs[i];
        multiSendData = abi.encodePacked(
          multiSendData,
          uint8(memTx.operation),
          memTx.to,
          memTx.value,
          memTx.data.length,
          memTx.data
        );
        unchecked {
          ++i;
        }
      }
      execTx = SafeTypes.Tx({
        to: MULTISEND,
        value: 0, // we are doing a delegatecall, so no need to send value
        data: abi.encodeWithSelector(
          IMultiSend.multiSend.selector,
          multiSendData
        ),
        operation: SafeTypes.Operation.DelegateCall
      });
    } else {
      execTx = SafeTypes.Tx({
        to: _txs[0].to,
        value: _txs[0].value,
        data: _txs[0].data,
        operation: _txs[0].operation
      });
    }
  }

  // Execute Transaction via dedicated Gelato msg.sender
  function _execute(
    address _safe,
    SafeTypes.Tx calldata _transaction
  ) internal returns (bool success) {
    (success, ) = ISafe(_safe).execTransactionFromModuleReturnData(
      _transaction.to,
      _transaction.value,
      _transaction.data,
      _transaction.operation
    );
  }
}
