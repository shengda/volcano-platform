import { mapInternalWallet } from "../mapping/mapWallet";
import type { InternalContactResolvers } from "./../../graphql/generated/types.generated";
import { getUser } from "@fountain/drizzle/src/user/database/getUser";
import { getWalletsByContactId } from "@fountain/drizzle/src/wallet/database/getWallet";

export const InternalContact: InternalContactResolvers = {
  wallets: async ({ contactId }) => {
    const wallets = await getWalletsByContactId(contactId);
    return wallets.map(mapInternalWallet);
  },
  user: async ({ userId }) => {
    if (!userId) return null;
    const user = await getUser(userId);
    if (!user) throw new Error("User not found");
    return user;
  },
};
