import { encodeMulti, MetaTransaction, OperationType } from "ethers-multisend";
import { MetaTransactionData } from "../safe";
import { Address } from "../types/Address";
import { NULL_ADDRESS, tokenInterface } from "../constants";

export const createSwapTxData = async ({
  value,
  to,
  data,
  allowanceTarget,
  sellToken,
  sellAmount,
}: {
  value: bigint;
  to: Address;
  data: string;
  allowanceTarget: Address;
  sellToken: Address;
  sellAmount: bigint;
}): Promise<MetaTransaction> => {
  if (allowanceTarget === NULL_ADDRESS) {
    // 0x returns 0x0 address for cases when no allowance is needed
    return {
      to,
      value: value.toString(),
      data,
      operation: OperationType.Call,
    } satisfies MetaTransaction;
  }

  // First approve 0x to spend the sell token
  const allowanceTx: MetaTransactionData = {
    to: sellToken,
    value: "0",
    data: tokenInterface.encodeFunctionData("approve", [
      allowanceTarget,
      sellAmount,
    ]),
    operation: OperationType.Call,
  };

  // Then execute the swap
  const swapTx: MetaTransactionData = {
    to: to,
    value: value.toString(),
    data: data,
    operation: OperationType.Call,
  };

  return encodeMulti([allowanceTx, swapTx]);
};
