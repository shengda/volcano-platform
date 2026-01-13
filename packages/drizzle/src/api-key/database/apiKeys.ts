import { drizzle } from "../../database";
import { UserId } from "../../user/database/schema";
import { apiKeys, ApiKeyId } from "./schema";
import { randomBytes } from "crypto";
import { eq } from "drizzle-orm";

export async function createKey(userId: UserId, name: string) {
  const key = randomBytes(24).toString("hex");
  const [apiKey] = await drizzle()
    .insert(apiKeys)
    .values({
      name,
      key,
      userId,
    })
    .returning();

  if (!apiKey) {
    throw new Error("API key not created");
  }

  return apiKey;
}

export async function getKeys(userId: UserId) {
  return drizzle().select().from(apiKeys).where(eq(apiKeys.userId, userId));
}

export async function updateKey(id: ApiKeyId, name: string) {
  const [updatedApiKey] = await drizzle()
    .update(apiKeys)
    .set({ name })
    .where(eq(apiKeys.id, id))
    .returning();

  if (!updatedApiKey) {
    throw new Error("API key not found");
  }

  return updatedApiKey;
}

export async function deleteKey(id: ApiKeyId) {
  const [deletedApiKey] = await drizzle()
    .delete(apiKeys)
    .where(eq(apiKeys.id, id))
    .returning();

  if (!deletedApiKey) {
    throw new Error("API key not found");
  }

  return deletedApiKey;
}
