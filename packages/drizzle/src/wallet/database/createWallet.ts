import { config } from "../../config";
import { signAsymmetric } from "../../config/kms";
import { drizzle } from "../../database";
import { WalletGroupId, wallets, walletsToGroups } from "../../database/schema";

type Wallet = typeof wallets.$inferInsert;

export async function createNewWallet(
  newWallet: Wallet,
  walletGroupIds: WalletGroupId[],
) {
  // SQL transaction inserts wallet and wallet to group relations
  const signature =
    config("server.environment") !== "local"
      ? await signAsymmetric(newWallet)
      : undefined;
  const wallet = await drizzle().transaction(async (tx) => {
    const [w] = await tx
      .insert(wallets)
      .values({
        name: newWallet.name,
        address: newWallet.address,
        status: newWallet.status,
        organizationId: newWallet.organizationId,
        contactId: newWallet.contactId,
        createdBy: newWallet.createdBy,
        chainIds: newWallet.chainIds,
        signature: signature,
      })
      .onConflictDoNothing()
      .returning();

    if (!w) {
      throw new Error("Wallet not created");
    }

    for (const groupId of walletGroupIds) {
      await tx.insert(walletsToGroups).values({
        groupId: groupId,
        organizationId: newWallet.organizationId,
        walletId: w.id,
      });
    }

    return w;
  });

  return wallet;
}
