import { FountainIdScalar } from "../../graphql/resolvers/FountainId";
import { organizationIdPrefix } from "@fountain/drizzle";

export const OrganizationId = FountainIdScalar({
  name: "OrganizationId",
  description: "Organization ID scalar type",
  prefix: organizationIdPrefix,
});
