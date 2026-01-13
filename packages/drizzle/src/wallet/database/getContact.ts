import { drizzle } from "../../database";
import {
  ContactId,
  OrganizationId,
  contacts,
  wallets,
} from "../../database/schema";
import { Email } from "@fountain/common/src/Email";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { eq, and, getTableColumns, inArray, ilike } from "drizzle-orm";

export function getContact(id: ContactId) {
  return drizzle().query.contacts.findFirst({
    where: eq(contacts.id, id),
  });
}

export function getContactByEmailAndOrg(
  email: Email,
  organizationId: OrganizationId,
) {
  return drizzle().query.contacts.findFirst({
    where: and(
      eq(contacts.organizationId, organizationId),
      eq(contacts.email, email),
    ),
  });
}

export function getOrgContacts(organizationId: OrganizationId) {
  return drizzle().query.contacts.findMany({
    where: eq(contacts.organizationId, organizationId),
  });
}

export async function getContactsByWalletAddresses(
  organizationId: OrganizationId,
  addresses: Address[],
) {
  const contactsResult = await drizzle()
    .select({ ...getTableColumns(contacts) })
    .from(contacts)
    .innerJoin(wallets, eq(wallets.contactId, contacts.id))
    .where(
      and(
        eq(wallets.organizationId, organizationId),
        inArray(wallets.address, addresses),
      ),
    );

  return contactsResult;
}

export async function getContactByWalletAddress(
  organizationId: OrganizationId,
  address: Address,
) {
  const [contactResult] = await drizzle()
    .select({ ...getTableColumns(contacts) })
    .from(contacts)
    .innerJoin(wallets, eq(wallets.contactId, contacts.id))
    .where(
      and(
        eq(wallets.organizationId, organizationId),
        // ilike for case-insensitive matching
        ilike(wallets.address, address),
      ),
    )
    .limit(1);

  return contactResult;
}
