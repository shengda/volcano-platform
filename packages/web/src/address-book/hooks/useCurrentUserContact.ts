import { useOrganizationContacts } from "./useOrganizationContacts";
import { useAuth0 } from "@auth0/auth0-react";

/**
 * Returns the contact object for the currently logged in user.
 *
 * @returns {Contact} The contact object for the currently logged in user.
 */
export function useCurrentUserContact() {
  const { user } = useAuth0();
  const { contacts } = useOrganizationContacts();

  return contacts.find((contact) => contact.email === user?.email);
}
