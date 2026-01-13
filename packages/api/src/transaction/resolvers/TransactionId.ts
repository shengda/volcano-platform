import { FountainId } from "@fountain/common/src/FountainId";
import { TransactionId as TransactionIdType } from "@fountain/drizzle/src/transaction/database/getTransactions";
import {
  delegateSmartContractTransactionIdPrefix,
  delegateSwapIdPrefix,
  delegateTransferIdPrefix,
  ownerSmartContractTransactionIdPrefix,
  ownerSwapIdPrefix,
  ownerTransferIdPrefix,
  policyUpdateTransactionIdPrefix,
  rejectTransactionIdPrefix,
  safeOwnershipTransactionIdPrefix,
  startAutomationTransactionIdPrefix,
  walletConnectTxIdPrefix,
} from "@fountain/drizzle/src/transaction/database/schema";
import { GraphQLScalarType, Kind, ValueNode } from "graphql";

/** GraphQL scalar for the {@link TransactionIdType} type. */
export const TransactionId = new GraphQLScalarType<TransactionIdType, string>({
  name: "TransactionId",
  description: "Transaction ID scalar type",
  serialize: (value: unknown): string => {
    if (typeof value !== "string") {
      throw new Error("Cannot serialize transaction ID: Not a string.");
    }

    return parseTransactionId(value);
  },
  parseValue: (value: unknown): TransactionIdType => {
    if (typeof value !== "string") {
      throw new Error("Cannot parse value to transaction ID: Not a string.");
    }

    return parseTransactionId(value);
  },
  parseLiteral: (astNode: ValueNode): TransactionIdType => {
    if (astNode.kind !== Kind.STRING) {
      throw new Error(
        "Cannot parse AST literal to transaction ID: Not a string.",
      );
    }

    return parseTransactionId(astNode.value);
  },
});

const transactionIdPrefixes = [
  ownerTransferIdPrefix,
  ownerSwapIdPrefix,
  ownerSmartContractTransactionIdPrefix,
  delegateTransferIdPrefix,
  delegateSwapIdPrefix,
  delegateSmartContractTransactionIdPrefix,
  rejectTransactionIdPrefix,
  policyUpdateTransactionIdPrefix,
  safeOwnershipTransactionIdPrefix,
  startAutomationTransactionIdPrefix,
  walletConnectTxIdPrefix,
] as const;

const parseTransactionId = (value: string): TransactionIdType => {
  for (const prefix of transactionIdPrefixes) {
    if (FountainId.isFountainId(prefix, value)) {
      return value;
    }
  }
  throw new Error("Invalid transaction prefix.");
};
