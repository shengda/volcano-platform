import { drizzle } from "../../database";
import { UserId, contacts } from "../../database/schema";
import { eq } from "drizzle-orm";

export function updateContactName({
  userId,
  firstName,
  lastName,
}: {
  userId: UserId;
  firstName: string;
  lastName: string;
}) {
  return drizzle().transaction(async (tx) => {
    const [updatedContact] = await tx
      .update(contacts)
      .set({
        firstName: firstName,
        lastName: lastName,
      })
      .where(eq(contacts.userId, userId))
      .returning();

    if (!updatedContact) throw new Error("Error updating user.");
    return updatedContact;
  });
}
