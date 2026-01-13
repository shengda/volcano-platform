import { drizzle } from "../../database";
import { SafeId, safes, safeStateEnum } from "./schema";
import { eq } from "drizzle-orm";

export const updateSafeNickname = async (name: string, safeId: SafeId) => {
  await drizzle().update(safes).set({ name }).where(eq(safes.id, safeId));
};

export const updateSafeStatus = async (
  state: (typeof safeStateEnum.enumValues)[number],
  safeId: SafeId,
) => {
  await drizzle().update(safes).set({ state }).where(eq(safes.id, safeId));
};
