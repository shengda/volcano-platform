import { drizzle } from "../../database";
import { WalletGroupId, walletGroups } from "../../database/schema";
import { eq } from "drizzle-orm";

export function editWalletGroup(name: string, groupId: WalletGroupId) {
  return drizzle()
    .update(walletGroups)
    .set({ name })
    .where(eq(walletGroups.id, groupId));
}
