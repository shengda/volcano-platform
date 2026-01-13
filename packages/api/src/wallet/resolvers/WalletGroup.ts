import { mapWallet } from "../mapping/mapWallet";
import type { WalletGroupResolvers } from "./../../graphql/generated/types.generated";
import { getWalletsByGroupId } from "@fountain/drizzle/src/wallet/database/getOrgWalletGroups";

export const WalletGroup: WalletGroupResolvers = {
  wallets: async (group) => {
    const response = await getWalletsByGroupId(group.id);
    return response.map((group) => {
      return mapWallet(group.wallet);
    });
  },
};
