import { drizzle } from "../../database";
import { UserId, users, usersToOrganizations } from "../../database/schema";
import { Email } from "@fountain/common/src/Email";
import { eq } from "drizzle-orm";

export function getUser(id: UserId) {
  return drizzle().query.users.findFirst({
    where: eq(users.id, id),
    with: {
      usersToOrganizations: true,
    },
  });
}

export function getUserByEmail(email: Email) {
  return drizzle().query.users.findFirst({
    where: eq(users.email, email),
    with: {
      usersToOrganizations: true,
    },
  });
}

export function getUserOrgs(id: UserId) {
  return drizzle().query.usersToOrganizations.findMany({
    where: eq(usersToOrganizations.userId, id),
    with: {
      organization: true,
    },
  });
}
