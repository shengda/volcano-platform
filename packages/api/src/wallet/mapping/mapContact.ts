import { Email } from "@fountain/common/src/Email";
import { UserId, ContactId, contacts } from "@fountain/drizzle";

type Contact = typeof contacts.$inferSelect;

type BaseContactMapper = {
  contactId: ContactId;
  email: Email;
  firstName: string;
  lastName: string;
  orgName: string | null;
  orgAddress: string | null;
  createdAt: Date;
};

export type InternalContactMapper = BaseContactMapper & {
  __typename: "InternalContact";
  userId: UserId | null;
};

export type ExternalContactMapper = BaseContactMapper & {
  __typename: "ExternalContact";
};

export const mapContact = (contact: Contact) => {
  switch (contact.type) {
    case "INTERNAL":
      return mapInternalContact(contact);
    case "EXTERNAL":
      return mapExternalContact(contact);
  }
};

export const mapInternalContact = (contact: Contact): InternalContactMapper =>
  ({
    __typename: "InternalContact",
    contactId: contact.id,
    email: contact.email,
    firstName: contact.firstName,
    lastName: contact.lastName,
    orgName: contact.orgName,
    orgAddress: contact.orgAddress,
    createdAt: contact.createdAt,
    userId: contact.userId,
  }) as const;

export const mapExternalContact = (contact: Contact): ExternalContactMapper =>
  ({
    __typename: "ExternalContact",
    contactId: contact.id,
    email: contact.email,
    firstName: contact.firstName,
    lastName: contact.lastName,
    orgName: contact.orgName,
    orgAddress: contact.orgAddress,
    createdAt: contact.createdAt,
  }) as const;
