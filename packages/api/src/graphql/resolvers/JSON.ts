import { GraphQLScalarType, ValueNode } from "graphql";

export const JSON = new GraphQLScalarType<unknown, unknown>({
  name: "JSON",
  description: "JSON description",
  serialize: (value: unknown): unknown => {
    return value;
  },
  parseValue: (value: unknown): unknown => {
    return value;
  },
  parseLiteral: (_astNode: ValueNode): unknown => {
    throw new Error("JSON graphQL unsupported");
  },
});
