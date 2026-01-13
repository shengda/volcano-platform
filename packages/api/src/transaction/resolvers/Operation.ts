import { GraphQLScalarType, Kind, ValueNode } from "graphql";

export const Operation = new GraphQLScalarType<0 | 1, number>({
  name: "Operation",
  description: "Transaction operation scalar type",
  serialize: (value: unknown): number => {
    if (typeof value !== "number") {
      throw new Error("Cannot serialize operation: Not a number.");
    }

    if (value !== 0 && value !== 1) {
      throw new Error("Cannot serialize operation: Invalid operation.");
    }

    return value;
  },
  parseValue: (value: unknown): 0 | 1 => {
    if (typeof value !== "number") {
      throw new Error("Cannot parse value to operation: Not a number.");
    }

    if (value !== 0 && value !== 1) {
      throw new Error("Cannot parse value to operation: Invalid operation.");
    }

    return value;
  },
  parseLiteral: (ast: ValueNode): 0 | 1 => {
    if (ast.kind !== Kind.INT) {
      throw new Error("Cannot parse AST literal to operation: Not an integer.");
    }

    const value = parseInt(ast.value, 10);

    if (value !== 0 && value !== 1) {
      throw new Error(
        "Cannot parse AST literal to operation: Invalid operation.",
      );
    }

    return value;
  },
});
