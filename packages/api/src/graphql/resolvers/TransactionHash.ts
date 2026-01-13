import { TransactionHash as TransactionHashType } from "@fountain/protocol-sdk/src/types/TransactionHash";
import { GraphQLScalarType, Kind, ValueNode } from "graphql";

export const TransactionHash = new GraphQLScalarType<
  TransactionHashType,
  string
>({
  name: "TransactionHash",
  description: "TransactionHash scalar type",
  serialize: (value: unknown): string => {
    if (typeof value !== "string") {
      throw new Error("Cannot serialize TransactionHash: Not a string.");
    }

    const txHash = TransactionHashType.ofString(value);
    if (txHash === undefined) {
      throw new Error("Cannot serialize TransactionHash: Invalid address.");
    }

    return txHash;
  },
  parseValue: (value: unknown): TransactionHashType => {
    if (typeof value !== "string") {
      throw new Error("Cannot parse value to TransactionHash: Not a string.");
    }

    const txHash = TransactionHashType.ofString(value);
    if (txHash === undefined) {
      throw new Error(
        "Cannot parse value to TransactionHash: Invalid address.",
      );
    }

    return txHash;
  },
  parseLiteral: (astNode: ValueNode): TransactionHashType => {
    if (astNode.kind !== Kind.STRING) {
      throw new Error(
        "Cannot parse AST literal to TransactionHash: Not a string.",
      );
    }

    const txHash = TransactionHashType.ofString(astNode.value);
    if (txHash === undefined) {
      throw new Error(
        "Cannot parse value to TransactionHash: Invalid address.",
      );
    }

    return txHash;
  },
});
