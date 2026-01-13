// SPDX-License-Identifier: LGPL-3.0-only
pragma solidity >=0.7.0 <0.9.0;

library MultiSendDecoderLib {
  struct MultiSendSingleDecoded {
    uint8 operation;
    address to;
    uint256 value;
    bytes data;
  }

  function _decodeTransactions(
    bytes calldata transactions,
    uint8 numberOfTransactions
  ) internal pure returns (MultiSendSingleDecoded[] memory) {
    // 4 bytes is the function selector, 32 bytes is for the location of the actual data, then 32 bytes for the
    // length  (https://docs.soliditylang.org/en/latest/abi-spec.html)
    uint256 offset = 68;
    // Temporary array to hold the decoded structs
    MultiSendSingleDecoded[] memory decoded = new MultiSendSingleDecoded[](
      numberOfTransactions
    );
    uint8 count = 0;
    while (offset < transactions.length) {
      // due to different types of padding there's some space left over in the end
      if (transactions.length - offset < 85) {
        break;
      }
      decoded[count] = _decodeSingleTransaction(offset, transactions);
      offset += 85 + decoded[count].data.length;
      count++;
    }
    return decoded;
  }

  function _decodeSingleTransaction(
    uint256 offset,
    bytes calldata transactions
  ) internal pure returns (MultiSendSingleDecoded memory) {
    // first byte
    uint8 operation = uint8(transactions[offset]);
    // next 20 bytes is the address
    address to = address(
      uint160(bytes20(transactions[offset + 1:offset + 21]))
    );
    // next 32 bytes is value
    uint256 value = uint256(bytes32(transactions[offset + 21:offset + 53]));
    // next 32 bytes is data length
    uint256 dataLength = uint256(
      bytes32(transactions[offset + 53:offset + 85])
    );
    // We get 85 by 1 + 20 + 32 + 32
    require(
      offset + 85 + dataLength <= transactions.length,
      "Invalid transaction data length"
    );
    bytes memory data = new bytes(dataLength);
    for (uint256 j = 0; j < dataLength; j++) {
      data[j] = transactions[offset + 85 + j];
    }

    return
      MultiSendSingleDecoded({
        operation: operation,
        to: to,
        value: value,
        data: data
      });
  }
}
