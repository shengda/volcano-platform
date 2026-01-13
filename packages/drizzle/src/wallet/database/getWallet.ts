import { drizzle } from "../../database";
import {
  ContactId,
  OrganizationId,
  UserId,
  WalletId,
  contacts,
  wallets,
} from "../../database/schema";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { eq, and, getTableColumns } from "drizzle-orm";

export async function getWallet(id: WalletId) {
  const wallet = await drizzle().query.wallets.findFirst({
    where: eq(wallets.id, id),
    with: {
      contact: true,
    },
  });

  if (wallet === undefined) {
    throw new Error("Wallet not found");
  }

  return wallet;
}

export async function getWalletsForUser(userId: UserId) {
  const result = await drizzle()
    .select({
      id: wallets.id,
      name: wallets.name,
      address: wallets.address,
    })
    .from(wallets)
    .innerJoin(contacts, eq(wallets.contactId, contacts.id))
    .where(eq(contacts.userId, userId));

  return result;
}

export async function getWalletsByContactId(contactId: ContactId) {
  const result = await drizzle().query.wallets.findMany({
    where: eq(wallets.contactId, contactId),
    with: {
      contact: true,
    },
  });

  return result;
}

export async function getOrgWalletByAddressAndType(
  organizationId: OrganizationId,
  address: Address,
  type: "INTERNAL" | "EXTERNAL",
) {
  const [wallet] = await drizzle()
    .select({
      ...getTableColumns(wallets),
    })
    .from(wallets)
    .innerJoin(contacts, eq(wallets.contactId, contacts.id))
    .where(
      and(
        eq(wallets.organizationId, organizationId),
        eq(wallets.address, address),
        eq(contacts.type, type),
      ),
    );

  return wallet;
}

export function getOrgWalletByAddress(
  organizationId: OrganizationId,
  address: Address,
) {
  return drizzle().query.wallets.findFirst({
    where: and(
      eq(wallets.organizationId, organizationId),
      eq(wallets.address, address),
    ),
  });
}

export function getOrgWalletById(organizationId: OrganizationId, id: WalletId) {
  return drizzle().query.wallets.findFirst({
    where: and(eq(wallets.organizationId, organizationId), eq(wallets.id, id)),
  });
}
