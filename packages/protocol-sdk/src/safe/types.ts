import { Address } from "../types/Address";

export type {
  MetaTransactionData,
  SafeTransaction,
  SafeSignature,
  TransactionResult,
} from "@safe-global/safe-core-sdk-types";

import z from "zod";

// Mapped to enum Operation in lib/SafeTypes.sol

export enum Operation {
  Call,
  DelegateCall,
}

export const TxSchema = z.object({
  to: Address.schema,
  data: z.string(),
  value: z.string(),
  operation: z.union([
    z.literal(Operation.Call),
    z.literal(Operation.DelegateCall),
  ]),
});
export type Tx = z.infer<typeof TxSchema>;

export type Transfer = {
  toAddress: Address;
  tokenAddress: Address;
  amount: bigint;
};

export type SwapType = "ZeroEx" | "Uniswap";

export type Swap = {
  sellToken: Address;
  buyToken: Address;
  sellAmount: bigint;
  buyAmount: bigint;
  recipient: Address;
  type: SwapType;
};

export const REJECT_TAG = "RejectTransaction";
export type RejectSafeTransaction = {
  nonce: bigint;
  type: typeof REJECT_TAG;
};

export const OWNER_TRANSFER_TAG = "OwnerTransfer";
export type OwnerTransferTransaction = {
  token: string;
  to: string;
  value: bigint;
  type: typeof OWNER_TRANSFER_TAG;
};

export const OWNER_SMART_CONTRACT_TRANSACTION_TAG =
  "OwnerSmartContractTransaction";
export type OwnerSmartContractTransaction = {
  to: string;
  value: bigint;
  data: string;
  type: typeof OWNER_SMART_CONTRACT_TRANSACTION_TAG;
};
