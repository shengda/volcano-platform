import { mapExternalWallet } from "../mapping/mapWallet";
import type { ExternalContactResolvers } from "./../../graphql/generated/types.generated";
import { getWalletsByContactId } from "@fountain/drizzle/src/wallet/database/getWallet";

export const ExternalContact: ExternalContactResolvers = {
  wallets: async ({ contactId }) => {
    const wallets = await getWalletsByContactId(contactId);
    return wallets.map(mapExternalWallet);
  },
};
