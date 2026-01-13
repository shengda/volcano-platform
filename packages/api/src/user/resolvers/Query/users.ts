import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { isNullish } from "@fountain/common/src/Undefined";
import { users as usersTable } from "@fountain/drizzle";
import { drizzle } from "@fountain/drizzle/src/database";
import { usersToOrganizations } from "@fountain/drizzle/src/database/schema";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { SQL, and, eq, inArray } from "drizzle-orm";

export const users: NonNullable<QueryResolvers["users"]> = async (
  _parent,
  { request },
  { authInfo },
) => {
  if (authInfo?.user === undefined) throw new Error("Unauthorized");
  assertOrganizationAccess(authInfo.user, request.organizationId);

  const conditions: SQL<unknown>[] = [];
  if (!isNullish(request.email)) {
    if (request.email.length === 0) {
      throw new Error("Bad Request: if set, email must be non-empty.");
    }

    conditions.push(inArray(usersTable.email, request.email));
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
      and(
        eq(usersToOrganizations.organizationId, request.organizationId),
        ...conditions,
      ),
    );

  return { users: rows };
};
