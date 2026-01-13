import { decodeAbiParameters } from "viem";

export const decodeTransactionArgs = (transactionArgs: `0x${string}`) => {
  const txData = decodeAbiParameters(
    [
      { name: "to", type: "address" },
      { name: "data", type: "bytes" },
      { name: "value", type: "uint256" },
      { name: "operation", type: "uint8" },
    ],
    transactionArgs,
  );
  return {
    to: txData[0],
    data: txData[1],
    value: txData[2],
    operation: txData[3],
  };
};
