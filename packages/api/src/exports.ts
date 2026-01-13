import { typeDefs } from "./graphql/generated/typeDefs.generated";
import { print } from "graphql/language/printer";

export const schema = print(typeDefs);
