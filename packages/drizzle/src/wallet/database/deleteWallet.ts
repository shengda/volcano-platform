import { drizzle } from "../../database";
import { WalletId, wallets } from "../../database/schema";
import { eq } from "drizzle-orm";

export function removeWallet(id: WalletId) {
  return drizzle().delete(wallets).where(eq(wallets.id, id));
}
