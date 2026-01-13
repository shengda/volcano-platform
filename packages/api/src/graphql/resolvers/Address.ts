import { Address as AddressType } from "@fountain/protocol-sdk/src/types/Address";
import { GraphQLScalarType, Kind, ValueNode } from "graphql";

/** GrpahQL scalar for the {@link AddressType} type. */
export const Address = new GraphQLScalarType<AddressType, string>({
  name: "Address",
  description: "Ethereum (EVM compatible) address scalar type",
  serialize: (value: unknown): string => {
    if (typeof value !== "string") {
      throw new Error("Cannot serialize EthereumAddress: Not a string.");
    }

    const address = AddressType.ofString(value);
    if (address === undefined) {
      throw new Error("Cannot serialize EthereumAddress: Invalid address.");
    }

    return address;
  },
  parseValue: (value: unknown): AddressType => {
    if (typeof value !== "string") {
      throw new Error("Cannot parse value to EthereumAddress: Not a string.");
    }

    const address = AddressType.ofString(value);
    if (address === undefined) {
      throw new Error(
        "Cannot parse value to EthereumAddress: Invalid address.",
      );
    }

    return address;
  },
  parseLiteral: (astNode: ValueNode): AddressType => {
    if (astNode.kind !== Kind.STRING) {
      throw new Error(
        "Cannot parse AST literal to EthereumAddress: Not a string.",
      );
    }

    const address = AddressType.ofString(astNode.value);
    if (address === undefined) {
      throw new Error(
        "Cannot parse value to EthereumAddress: Invalid address.",
      );
    }

    return address;
  },
});
