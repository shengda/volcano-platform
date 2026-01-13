import { drizzle } from "../../database";
import { UserId, users } from "../../database/schema";
import { eq } from "drizzle-orm";

export function updateUserName({
  id,
  firstName,
  lastName,
}: {
  id: UserId;
  firstName: string;
  lastName: string;
}) {
  return drizzle().transaction(async (tx) => {
    const [updatedUser] = await tx
      .update(users)
      .set({
        // We do not allow the updating of email currently, hence why we do not pass in the entire user object
        firstName: firstName,
        lastName: lastName,
      })
      .where(eq(users.id, id))
      .returning();

    if (!updatedUser) throw new Error("Error updating user.");
    return updatedUser;
  });
}
