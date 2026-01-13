import { FountainIdScalar } from "../../graphql/resolvers/FountainId";
import { walletGroupIdPrefix } from "@fountain/drizzle/src/wallet/database/schema";

export const WalletGroupId = FountainIdScalar({
  name: "WalletGroupId",
  description: "WalletGroup ID scalar type",
  prefix: walletGroupIdPrefix,
});
