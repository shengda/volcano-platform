import { FountainIdScalar } from "../../graphql/resolvers/FountainId";
import { safeIdPrefix } from "@fountain/drizzle/src/database/schema";

export const SafeId = FountainIdScalar({
  name: "SafeId",
  description: "Safe ID scalar type",
  prefix: safeIdPrefix,
});
