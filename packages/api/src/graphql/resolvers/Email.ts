import { Email as EmailType } from "@fountain/common/src/Email";
import { GraphQLScalarType, Kind, ValueNode } from "graphql";

/** GrpahQL scalar for the {@link EmailType} type. */
export const Email = new GraphQLScalarType<EmailType, string>({
  name: "Email",
  description: "Standard email scalar type",
  serialize: (value: unknown): string => {
    if (typeof value !== "string") {
      throw new Error("Cannot serialize email: Not a string.");
    }

    const email = EmailType.ofString(value);
    if (email === undefined) {
      throw new Error("Cannot serialize email: Invalid email.");
    }

    return email;
  },
  parseValue: (value: unknown): EmailType => {
    if (typeof value !== "string") {
      throw new Error("Cannot parse value to email: Not a string.");
    }

    const email = EmailType.ofString(value);
    if (email === undefined) {
      throw new Error("Cannot parse value to email: Invalid email.");
    }

    return email;
  },
  parseLiteral: (astNode: ValueNode): EmailType => {
    if (astNode.kind !== Kind.STRING) {
      throw new Error("Cannot parse AST literal to email: Not a string.");
    }

    const email = EmailType.ofString(astNode.value);
    if (email === undefined) {
      throw new Error("Cannot parse value to email: Invalid email.");
    }

    return email;
  },
});
