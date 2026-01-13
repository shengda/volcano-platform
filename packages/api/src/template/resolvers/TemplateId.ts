import { FountainIdScalar } from "../../graphql/resolvers/FountainId";
import { templateIdPrefix } from "@fountain/drizzle/src/database/schema";

export const TemplateId = FountainIdScalar({
  name: "TemplateId",
  description: "Tepmlate ID scalar type",
  prefix: templateIdPrefix,
});
