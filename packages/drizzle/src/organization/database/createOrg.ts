import { drizzle } from "../../database";
import {
  contacts,
  organizations,
  users,
  usersToOrganizations,
} from "../../database/schema";

type Organization = typeof organizations.$inferInsert;
type User = typeof users.$inferSelect;

// When creating an organization:
// 1. Insert the organization into the organizations table
// 2. Insert the user into the usersToOrganizations table with role "ADMIN"
// 3. Insert the user into the contacts table
export function createOrg(newOrg: Organization, user: User) {
  return drizzle().transaction(async (tx) => {
    const [organization] = await tx
      .insert(organizations)
      .values({
        name: newOrg.name,
      })
      .returning();
    if (!organization) {
      throw new Error("Organization not created");
    }
    await tx.insert(usersToOrganizations).values({
      userId: user.id,
      organizationId: organization.id,
      role: "ADMIN",
      userStatus: "ACTIVE",
    });

    await tx.insert(contacts).values({
      type: "INTERNAL",
      entity: "INDIVIDUAL",
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      organizationId: organization.id,
      userId: user.id,
      createdBy: user.id,
    });

    return organization;
  });
}
