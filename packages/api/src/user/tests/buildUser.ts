import { faker } from "@faker-js/faker";
import { Email } from "@fountain/common/src/Email";
import { users } from "@fountain/drizzle";
import { drizzle } from "@fountain/drizzle/src/database";

type User = typeof users.$inferInsert;

export function generateUserInsert() {
  return {
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    email: Email.ofStringOrThrow(faker.internet.email()),
  };
}

export async function buildUser(partial: Partial<User> = {}) {
  const [user] = await drizzle()
    .insert(users)
    .values({
      ...generateUserInsert(),
      ...partial,
    })
    .returning();

  if (!user) {
    throw new Error("User not created");
  }

  return user;
}
