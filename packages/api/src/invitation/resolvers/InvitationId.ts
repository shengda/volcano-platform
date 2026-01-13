import { FountainIdScalar } from "../../graphql/resolvers/FountainId";
import { invitationIdPrefix } from "@fountain/drizzle/src/invitation/database/schema";

export const InvitationId = FountainIdScalar({
  name: "InvitationId",
  description: "Invitation ID scalar type",
  prefix: invitationIdPrefix,
});
