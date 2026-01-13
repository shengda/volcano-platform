import { faker } from "@faker-js/faker";
import {
  drizzle,
  organizations,
  usersToOrganizations,
} from "@fountain/drizzle";

type Organization = typeof organizations.$inferInsert;
type UserToOrganization = typeof usersToOrganizations.$inferInsert;

export function generateOrgInsert() {
  return {
    name: faker.company.name(),
  };
}
export async function buildOrg(partial: Partial<Organization> = {}) {
  const [organization] = await drizzle()
    .insert(organizations)
    .values({
      ...generateOrgInsert(),
      ...partial,
    })
    .returning();
  if (!organization) {
    throw new Error("Organization not created");
  }
  return organization;
}

export async function buildUserToOrg(userToOrg: UserToOrganization) {
  const [organization] = await drizzle()
    .insert(usersToOrganizations)
    .values({
      ...userToOrg,
    })
    .returning();
  if (!organization) {
    throw new Error("Organization not created");
  }
  return organization;
}
