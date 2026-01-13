import { drizzle } from "../../database";
import { WalletGroupId, WalletId, walletsToGroups } from "./schema";
import { eq } from "drizzle-orm";

export function getWalletGroups(walletId: WalletId) {
  return drizzle().query.walletsToGroups.findMany({
    where: eq(walletsToGroups.walletId, walletId),
  });
}

export function getWalletsOfGroup(groupId: WalletGroupId) {
  return drizzle().query.walletsToGroups.findMany({
    where: eq(walletsToGroups.groupId, groupId),
  });
}
