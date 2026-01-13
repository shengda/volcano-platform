import { drizzle } from "..";
import { signAsymmetric } from "../../config/kms";
import { wallets } from "../schema";
import { LOG } from "@fountain/protocol-sdk/src/logs/logger";
import { eq, isNull } from "drizzle-orm";

const addWalletSignatures = async () => {
  const allWallets = await drizzle()
    .select({
      id: wallets.id,
      name: wallets.name,
      address: wallets.address,
      status: wallets.status,
      organizationId: wallets.organizationId,
      contactId: wallets.contactId,
      createdBy: wallets.createdBy,
      chainIds: wallets.chainIds,
    })
    .from(wallets)
    .where(isNull(wallets.signature));

  for (const wallet of allWallets) {
    LOG.info(`Signing wallet ${wallet.id}`);
    const signature = await signAsymmetric({
      name: wallet.name,
      address: wallet.address,
      status: wallet.status,
      organizationId: wallet.organizationId,
      contactId: wallet.contactId,
      createdBy: wallet.createdBy,
      chainIds: wallet.chainIds,
    });
    await drizzle()
      .update(wallets)
      .set({ signature })
      .where(eq(wallets.id, wallet.id));
  }
};

addWalletSignatures();
