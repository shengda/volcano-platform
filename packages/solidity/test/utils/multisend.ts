import { ethers } from "hardhat";
import { Tx } from "./gelatoUtils";

// ref: https://github.com/safe-global/safe-smart-account/blob/main/contracts/libraries/MultiSend.sol#L20-%23L25
export const encodeMultisendTx = (transaction: Tx): string =>
  // instead of using defaultAbiCoder.encode, we use solidityPacked because MultiSend.sol
  // expects data to be packed for gas efficiency, learn more in reference above
  ethers.solidityPacked(
    ["uint8", "address", "uint256", "uint256", "bytes"],
    [
      transaction.operation,
      transaction.to,
      transaction.value,
      // data is hex encoded, so we need to substract the 0x prefix and divide by 2 to get the byte length
      (transaction.data.length - 2) / 2,
      transaction.data,
    ],
  );
