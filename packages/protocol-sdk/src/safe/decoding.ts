import { SafeTransaction } from "./types";
import {
  GNOSIS_SAFE_INTERFACE,
  NATIVE_CURRENCY_ADDRESS,
  tokenInterface,
} from "../constants";
import EthSafeTransaction from "@safe-global/protocol-kit/dist/src/utils/transactions/SafeTransaction";
import {
  DelegateTransactionDataSchema,
  DelegateTxData,
  POLICY_CHANGE_TAG,
  PolicyChangeTransaction,
  SafeTransactionDataSchema,
  TransactionData,
} from "../";
import { SafeTransactionData } from "@safe-global/safe-core-sdk-types";
import { PolicyChange, decodeMultiSendPolicyChange } from "..";
import { ChainId } from "../types/ChainId";
import { Address } from "../types/Address";

export const decodeSafeTransaction = (calldata: string): SafeTransaction => {
  const [
    to,
    value,
    data,
    operation,
    safeTxGas,
    baseGas,
    gasPrice,
    gasToken,
    refundReceiver,
  ] = GNOSIS_SAFE_INTERFACE.decodeFunctionData("execTransaction", calldata);

  return new EthSafeTransaction({
    to,
    value,
    data,
    operation,
    safeTxGas,
    baseGas,
    gasPrice,
    gasToken,
    refundReceiver,
    nonce: -1,
  });
};

export const decodeTransferData = ({
  to,
  value,
  data,
}: {
  to: Address;
  value: bigint;
  data: string;
}): Readonly<{
  tokenAddress: Address;
  toAddress: Address;
  amount: bigint;
}> => {
  if (!data || data === "0x") {
    if (value <= 0n) throw new Error("Invalid value");
    return {
      tokenAddress: NATIVE_CURRENCY_ADDRESS,
      toAddress: to,
      amount: value,
    };
  }

  const selector = tokenInterface.getFunction("transfer")?.selector;

  if (data.slice(0, 10) !== selector)
    throw new Error("Invalid transfer selector");
  const [_to, _value] = tokenInterface.decodeFunctionData("transfer", data);
  const toAddress = Address.ofString(_to);
  if (toAddress === undefined) throw new Error("Invalid to address");
  const amount = BigInt(_value);
  if (amount <= 0n) throw new Error("Invalid amount");
  return {
    tokenAddress: to,
    toAddress: toAddress,
    amount: amount,
  };
};

export const decodeRejectTransaction = ({
  safeAddress,
  to,
  value,
  data,
}: {
  safeAddress: Address;
  to: Address;
  value: bigint;
  data: string;
}): Readonly<{
  to: Address;
  value: bigint;
  data: string;
}> => {
  if (to !== safeAddress) throw new Error("Invalid to address");
  if (value !== 0n) throw new Error("Invalid value");
  if (data !== "0x") throw new Error("Invalid data");
  return { to, value, data };
};

export const isOwnerTransaction = (
  tx: TransactionData,
): SafeTransactionData | undefined => {
  try {
    return SafeTransactionDataSchema.parse(tx);
  } catch {
    return undefined;
  }
};

export const isDelegateTransaction = (
  tx: TransactionData,
): DelegateTxData | undefined => {
  try {
    return DelegateTransactionDataSchema.parse(tx);
  } catch {
    return undefined;
  }
};

export const decodePolicyTransactionFromDB = (
  data: string,
  chainId: ChainId,
): PolicyChangeTransaction => {
  const changes: PolicyChange[] = decodeMultiSendPolicyChange(data, chainId);

  return {
    changes,
    type: POLICY_CHANGE_TAG,
  };
};
