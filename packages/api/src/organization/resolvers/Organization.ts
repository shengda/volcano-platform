import { mapSafe } from "../../safe/resolvers/Query/safe";
import { mapWallet } from "../../wallet/mapping/mapWallet";
import type { OrganizationResolvers } from "./../../graphql/generated/types.generated";
import { isNotNullish, isNullish } from "@fountain/common/src/Undefined";
import {
  safes as safesTable,
  users as usersTable,
  usersToOrganizations,
} from "@fountain/drizzle";
import { drizzle } from "@fountain/drizzle/src/database";
import { getOrgUsers } from "@fountain/drizzle/src/organization/database/getOrg";
import { wallets } from "@fountain/drizzle/src/wallet/database/schema";
import { and, eq, inArray, SQL } from "drizzle-orm";

export const Organization: OrganizationResolvers = {
  members: async (org) => {
    const members = await getOrgUsers(org.id);

    return members.map((r) => ({
      role: {
        name: r.role,
      },
      user: r.user,
      joinedAt: r.createdAt,
      status: r.userStatus,
    }));
  },
  wallets: async (org, orgWalletsArg) => {
    const andConditions = [eq(wallets.organizationId, org.id)];

    if (isNotNullish(orgWalletsArg.addresses)) {
      if (orgWalletsArg.addresses.length === 0) {
        throw new Error("Addresses field is required to be not empty if set");
      }

      andConditions.push(inArray(wallets.address, orgWalletsArg.addresses));
    }

    const dbWallets = await drizzle().query.wallets.findMany({
      where: and(...andConditions),
      with: {
        contact: true,
      },
    });

    return dbWallets.map((wallet) => {
      return mapWallet(wallet);
    });
  },
  safes: async (org, orgSafesArg) => {
    const conditions: SQL<unknown>[] = [eq(safesTable.organizationId, org.id)];

    if (orgSafesArg.chainId) {
      conditions.push(eq(safesTable.chainId, orgSafesArg.chainId));
    }

    if (!orgSafesArg.includeHidden) {
      conditions.push(eq(safesTable.state, "ACTIVE"));
    }

    const safes = await drizzle().query.safes.findMany({
      where: and(...conditions),
    });

    return safes.map(mapSafe);
  },
  users: async (org, orgUsersArg) => {
    const conditions: SQL<unknown>[] = [];
    if (!isNullish(orgUsersArg.emails)) {
      if (orgUsersArg.emails.length === 0) {
        throw new Error("Bad Request: if set, email must be non-empty.");
      }

      conditions.push(inArray(usersTable.email, orgUsersArg.emails));
    }

    const rows = await drizzle()
      .select({
        id: usersTable.id,
        firstName: usersTable.firstName,
        lastName: usersTable.lastName,
        email: usersTable.email,
        createdAt: usersTable.createdAt,
      })
      .from(usersTable)
      .innerJoin(
        usersToOrganizations,
        eq(usersToOrganizations.userId, usersTable.id),
      )
      .where(
        and(eq(usersToOrganizations.organizationId, org.id), ...conditions),
      );

    return rows;
  },
};
