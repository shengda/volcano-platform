import { z } from "zod";
import { TransactionHash } from "./types/TransactionHash";
import {
  CANCEL_AUTOMATION_TAG,
  CREATE_AUTOMATION_TAG,
  CancelAutomationTransaction,
  CreateAutomationTransaction,
  PAUSE_AUTOMATION_TAG,
  PauseAutomationTransaction,
  UNPAUSE_AUTOMATION_TAG,
  UnpauseAutomationTransaction,
} from "./automations";
import {
  OWNERSHIP_UPDATE_TAG,
  OWNER_SMART_CONTRACT_TRANSACTION_TAG,
  OWNER_TRANSFER_TAG,
  OwnerSmartContractTransaction,
  OwnerTransferTransaction,
  OwnershipUpdateTransaction,
  REJECT_TAG,
  RejectSafeTransaction,
  SafeTransaction,
} from "./safe";
import {
  DELEGATE_SMART_CONTRACT_TRANSACTION_TAG,
  DELEGATE_TRANSFER_TAG,
  DelegateSmartContractTransaction,
  DelegateTransferTransaction,
  POLICY_CHANGE_TAG,
  PolicyChangeTransaction,
} from "./policies";

export type HashedSafeTransaction = Readonly<{
  safeTx: SafeTransaction;
  safeTxHash: TransactionHash;
}>;

export type HashedDelegateTransaction = Readonly<{
  delegateTx: DelegateTxData;
  delegateTxHash: TransactionHash;
}>;

export type PreparedTransaction = {
  tx: TransactionData;
  type: TransactionType;
  hash: TransactionHash;
  safeTx?: SafeTransaction;
};

export type Transaction =
  | DelegateTransferTransaction
  | DelegateSmartContractTransaction
  | OwnerTransferTransaction
  | OwnerSmartContractTransaction
  | OwnershipUpdateTransaction
  | PolicyChangeTransaction
  | RejectSafeTransaction
  | CreateAutomationTransaction
  | CancelAutomationTransaction
  | PauseAutomationTransaction
  | UnpauseAutomationTransaction;

export const SafeTransactionDataSchema = z.object({
  to: z.string(),
  value: z.string(),
  nonce: z.number(),
  data: z.string(),
  operation: z.union([z.literal(0), z.literal(1)]),
  safeTxGas: z.string(),
  baseGas: z.string(),
  gasPrice: z.string(),
  gasToken: z.string(),
  refundReceiver: z.string(),
});
export type SafeTxData = z.infer<typeof SafeTransactionDataSchema>;

export const DelegateTransactionDataSchema = z.object({
  safe: z.string(),
  delegate: z.string(),
  groupId: z.string(),
  to: z.string(),
  value: z.string(),
  data: z.string(),
  operation: z.union([z.literal(0), z.literal(1)]),
  transactionIndex: z.string(),
});
export type DelegateTxData = z.infer<typeof DelegateTransactionDataSchema>;

export const DomainDataSchema = z.object({
  chainId: z.string(),
  verifyingContract: z.string(),
});
export type DomainData = z.infer<typeof DomainDataSchema>;

export const TransactionDataSchema = z.union([
  SafeTransactionDataSchema,
  DelegateTransactionDataSchema,
]);
export type TransactionData = z.infer<typeof TransactionDataSchema>;

export type TransactionType = Transaction["type"];
export const TransactionTypeSchema = z
  .enum([
    POLICY_CHANGE_TAG,
    OWNER_TRANSFER_TAG,
    OWNER_SMART_CONTRACT_TRANSACTION_TAG,
    OWNERSHIP_UPDATE_TAG,
    REJECT_TAG,
    DELEGATE_TRANSFER_TAG,
    DELEGATE_SMART_CONTRACT_TRANSACTION_TAG,
    CREATE_AUTOMATION_TAG,
    CANCEL_AUTOMATION_TAG,
    PAUSE_AUTOMATION_TAG,
    UNPAUSE_AUTOMATION_TAG,
  ])
  .transform<TransactionType>((x) => x);

export const TransactionFromDBSchema = z.object({
  tx: TransactionDataSchema,
  type: TransactionTypeSchema,
  data: z.unknown(),
});

export type TransactionFromDB = z.infer<typeof TransactionFromDBSchema>;

// mapped off of IntentActionManager.SafeIntent from solidity
export const StaticIntentSafeIntentSchema = z.object({
  to: z.string(),
  value: z.string(),
  data: z.string(),
  operation: z.union([z.literal(0), z.literal(1)]),
  safe: z.string(),
  nonce: z.string(),
  maxExecutions: z.string(),
  deadline: z.string(),
});
export type StaticIntentSafeIntent = z.infer<
  typeof StaticIntentSafeIntentSchema
>;
