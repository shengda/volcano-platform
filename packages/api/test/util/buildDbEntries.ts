import { generateOrgInsert } from "../../src/organization/test/buildOrg";
import { buildUser } from "../../src/user/tests/buildUser";
import { generateWalletInsert } from "../../src/wallet/tests/buildWallet";
import {
  drizzle,
  ContactId,
  OrganizationId,
  UserId,
  contacts,
  organizations,
  rolesEnum,
  users,
  usersToOrganizations,
  wallets,
} from "@fountain/drizzle";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { eq } from "drizzle-orm";
import { ArrayValues } from "type-fest";

type Role = ArrayValues<typeof rolesEnum.enumValues>;
type User = typeof users.$inferInsert;
type Organization = typeof organizations.$inferInsert;
type Wallet = typeof wallets.$inferInsert;

export async function buildUserInOrg({
  role,
  partialUser,
  partialOrg,
}: {
  role: Role;
  partialUser?: Partial<User>;
  partialOrg?: Partial<Organization>;
}) {
  const user = await buildUser(partialUser);

  const { org, contact } = await drizzle().transaction(async (tx) => {
    // these next 2 blocks are effectively a getOrCreate. Doesn't seem we can do that with drizzle
    // (only updateOnConflict/doNothingOnConflict exists)
    let org;
    if (partialOrg?.id) {
      org = await tx.query.organizations.findFirst({
        where: eq(organizations.id, partialOrg.id),
      });
    }
    if (!org) {
      const [newOrg] = await tx
        .insert(organizations)
        .values({
          ...generateOrgInsert(),
          ...partialOrg,
        })
        .returning();
      org = newOrg;
    }

    if (!org) {
      throw new Error("Organization not created");
    }

    const [userToOrg] = await tx
      .insert(usersToOrganizations)
      .values({
        organizationId: org.id,
        userId: user.id,
        role,
        userStatus: "ACTIVE",
      })
      .returning();

    if (!userToOrg) {
      throw new Error("User to org not created");
    }

    const [newContact] = await tx
      .insert(contacts)
      .values({
        type: "INTERNAL",
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        organizationId: org.id,
        userId: user.id,
        entity: "INDIVIDUAL",
        createdBy: user.id,
      })
      .returning();

    if (!newContact) {
      throw new Error("Contact not created");
    }

    return { org: org, contact: newContact };
  });

  return { user, org, contact };
}

export async function buildWallet({
  contactId,
  organizationId,
  createdBy,
  chainIds,
  partial,
}: {
  contactId: ContactId;
  organizationId: OrganizationId;
  createdBy: UserId;
  chainIds: ChainId[];
  partial: Partial<Wallet>;
}) {
  const [wallet] = await drizzle()
    .insert(wallets)
    .values({
      ...generateWalletInsert(),
      contactId,
      organizationId,
      createdBy,
      chainIds,
      ...partial,
    })
    .returning();

  if (!wallet) {
    throw new Error("Wallet not created");
  }

  return wallet;
}
