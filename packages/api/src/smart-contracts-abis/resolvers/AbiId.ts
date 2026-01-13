import { FountainIdScalar } from "../../graphql/resolvers/FountainId";
import { customAbiIdPrefix } from "@fountain/drizzle/src/database/schema";

export const AbiId = FountainIdScalar({
  name: "AbiId",
  description: "ABI ID scalar type",
  prefix: customAbiIdPrefix,
});
