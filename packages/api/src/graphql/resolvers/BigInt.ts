import { BigInt as makeBigInt } from "@fountain/common/src/BigInt";
import { GraphQLScalarType, Kind, ValueNode } from "graphql";

export const BigInt = new GraphQLScalarType<bigint, bigint>({
  name: "BigInt",
  description: "Javascript big integer type",
  serialize: (value: unknown): bigint => {
    switch (typeof value) {
      case "bigint":
        return value;
      case "string":
      case "number":
      case "boolean":
        return makeBigInt(value);
      case "symbol":
      case "undefined":
      case "object":
      case "function":
        throw new Error("Cannot serialize value to bigint.");
    }
  },
  parseValue: (value: unknown): bigint => {
    switch (typeof value) {
      case "bigint":
        return value;
      case "string":
      case "number":
      case "boolean":
        return makeBigInt(value);
      case "symbol":
      case "undefined":
      case "object":
      case "function":
        throw new Error("Cannot serialize value to bigint.");
    }
  },
  parseLiteral: (astNode: ValueNode): bigint => {
    switch (astNode.kind) {
      case Kind.INT:
      case Kind.STRING:
        return makeBigInt(astNode.value);
      case Kind.VARIABLE:
      case Kind.FLOAT:
      case Kind.BOOLEAN:
      case Kind.NULL:
      case Kind.ENUM:
      case Kind.LIST:
      case Kind.OBJECT:
        throw new Error("Cannot parse value to bigint.");
    }
  },
});
