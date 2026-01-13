import { FountainIdScalar } from "../../graphql/resolvers/FountainId";
import { contactIdPrefix } from "@fountain/drizzle/src/wallet/database/schema";

export const ContactId = FountainIdScalar({
  name: "ContactId",
  description: "Contact ID scalar type",
  prefix: contactIdPrefix,
});
