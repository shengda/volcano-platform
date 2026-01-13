import { FountainIdScalar } from "../../graphql/resolvers/FountainId";
import { apiKeyIdPrefix } from "@fountain/drizzle";

export const ApiKeyId = FountainIdScalar({
  name: "ApiKeyId",
  description: "API Key ID scalar type",
  prefix: apiKeyIdPrefix,
});
