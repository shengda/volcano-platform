import { drizzle } from "../../database";
import { contacts } from "../../database/schema";
import { getContactByEmailAndOrg } from "./getContact";

type Contact = typeof contacts.$inferInsert;

export async function insertContactOrIgnore(newContact: Contact) {
  const existingContact = await getContactByEmailAndOrg(
    newContact.email,
    newContact.organizationId,
  );
  if (existingContact) {
    return existingContact;
  }
  const [contact] = await drizzle()
    .insert(contacts)
    .values(newContact)
    .returning();
  if (!contact) {
    throw new Error("Contact not created");
  }

  return contact;
}
