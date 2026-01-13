import { FountainIdScalar } from "../../graphql/resolvers/FountainId";
import { userIdPrefix } from "@fountain/drizzle";

export const UserId = FountainIdScalar({
  name: "UserId",
  description: "User ID scalar type",
  prefix: userIdPrefix,
});
