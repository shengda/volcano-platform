import { mapInternalContact } from "../mapping/mapContact";
import type { InternalWalletResolvers } from "./../../graphql/generated/types.generated";
import { getContact } from "@fountain/drizzle/src/wallet/database/getContact";

export const InternalWallet: InternalWalletResolvers = {
  contact: async ({ contactId }) => {
    const contact = await getContact(contactId);
    if (!contact) throw new Error("Contact not found");
    return mapInternalContact(contact);
  },
};
