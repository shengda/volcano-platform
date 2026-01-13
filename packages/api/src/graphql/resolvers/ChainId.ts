import { ChainId as ChainIdType } from "@fountain/protocol-sdk/src/types/ChainId";
import { GraphQLScalarType, Kind, ValueNode } from "graphql";

export const ChainId = new GraphQLScalarType<ChainIdType, string>({
  name: "ChainId",
  description: "The ID of a blockchain.",
  /** Accept a value from the client. */
  parseValue(value: unknown): ChainIdType {
    return parseChainIdOrThrow(value);
  },
  /** Send a value to the client. */
  serialize(value: unknown): string {
    return String(parseChainIdOrThrow(value));
  },
  /** Accept a value from the client, as an AST node. */
  parseLiteral(valueNode: ValueNode): ChainIdType {
    switch (valueNode.kind) {
      case Kind.INT: // Fall through
      case Kind.STRING: {
        return parseChainIdOrThrow(valueNode.value);
      }
      default: {
        throw new Error(`Unrecognized ChainId value type: ${valueNode.kind}`);
      }
    }
  },
});

function parseChainIdOrThrow(value: unknown): ChainIdType {
  let v: unknown = value;
  if (typeof v === "string") {
    try {
      v = Number.parseInt(v);
    } catch {
      throw new Error("Cannot serialize string as ChainId: Not an integer.");
    }
  }

  if (typeof v === "number") {
    try {
      v = BigInt(v);
    } catch {
      throw new Error("Cannot serialize number as ChainId: Not an integer.");
    }
  }

  if (typeof v === "bigint") {
    const c = ChainIdType.ofInt(v);
    if (c === undefined) {
      throw new Error("Cannot convert bigint to ChainId");
    }

    return c;
  }

  throw new Error("Cannot serialize value as ChainId.");
}
