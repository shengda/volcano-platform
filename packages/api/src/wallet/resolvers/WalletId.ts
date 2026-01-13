import { FountainIdScalar } from "../../graphql/resolvers/FountainId";
import { walletIdPrefix } from "@fountain/drizzle/src/wallet/database/schema";

export const WalletId = FountainIdScalar({
  name: "WalletId",
  description: "Wallet ID scalar type",
  prefix: walletIdPrefix,
});
