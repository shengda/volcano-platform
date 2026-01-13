import { GraphQLScalarType, Kind, ValueNode } from "graphql";

export const DateTime = new GraphQLScalarType<Date, string>({
  name: "DateTime",
  description: "DateTime description",
  serialize: (value: unknown): string => {
    switch (typeof value) {
      case "string":
        return new Date(value).toISOString();
      case "object":
        if (value instanceof Date) {
          return value.toISOString();
        }
      // fallthrough
      case "bigint":
      case "number":
      case "boolean":
      case "symbol":
      case "undefined":
      case "function":
        throw new Error("Cannot serialize DateTime value to string.");
    }
  },
  parseValue: (value: unknown): Date => {
    switch (typeof value) {
      case "string":
        return new Date(value);
      case "object":
        if (value instanceof Date) {
          return value;
        }
      // fallthrough
      case "bigint":
      case "number":
      case "boolean":
      case "symbol":
      case "undefined":
      case "function":
        throw new Error("Cannot parse value to Date.");
    }
  },
  parseLiteral: (astNode: ValueNode): Date => {
    switch (astNode.kind) {
      case Kind.STRING:
        return new Date(astNode.value);
      case Kind.OBJECT:
      case Kind.INT:
      case Kind.VARIABLE:
      case Kind.FLOAT:
      case Kind.BOOLEAN:
      case Kind.NULL:
      case Kind.ENUM:
      case Kind.LIST:
        throw new Error("Cannot parse value to Date.");
    }
  },
});
