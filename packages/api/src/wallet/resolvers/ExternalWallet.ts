import { mapExternalContact } from "../mapping/mapContact";
import type { ExternalWalletResolvers } from "./../../graphql/generated/types.generated";
import { getContact } from "@fountain/drizzle/src/wallet/database/getContact";

export const ExternalWallet: ExternalWalletResolvers = {
  /* Implement ExternalWallet resolver logic here */
  contact: async ({ contactId }) => {
    const contact = await getContact(contactId);
    if (!contact) throw new Error("Contact not found");
    return mapExternalContact(contact);
  },
};
