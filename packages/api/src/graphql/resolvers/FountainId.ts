import { FountainId } from "@fountain/common/src/FountainId";
import { GraphQLScalarType, Kind } from "graphql";

export const FountainIdScalar = <T extends string>({
  name,
  description,
  prefix,
}: {
  name: string;
  description: string;
  prefix: T;
}) => {
  return new GraphQLScalarType<FountainId<T>, string>({
    name,
    description,
    serialize: (value: unknown): string => {
      if (typeof value !== "string") {
        throw new Error("Cannot serialize ID: Not a string.");
      }

      const isValid = FountainId.isFountainId(prefix, value);
      if (!isValid) {
        throw new Error("Cannot serialize ID: Invalid ID.");
      }

      return value;
    },
    parseValue: (value: unknown): FountainId<T> => {
      if (typeof value !== "string") {
        throw new Error("Cannot parse value to ID: Not a string.");
      }

      const isValid = FountainId.isFountainId(prefix, value);
      if (!isValid) {
        throw new Error("Cannot parse value to ID: Invalid ID.");
      }

      return value;
    },
    parseLiteral: (astNode): FountainId<T> => {
      if (astNode.kind !== Kind.STRING) {
        throw new Error("Cannot parse AST literal to ID: Not a string.");
      }

      const isValid = FountainId.isFountainId(prefix, astNode.value);
      if (!isValid) {
        throw new Error("Cannot parse value to ID: Invalid ID.");
      }

      return astNode.value;
    },
  });
};
