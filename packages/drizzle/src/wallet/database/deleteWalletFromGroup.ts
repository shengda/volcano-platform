import { drizzle } from "../../database";
import {
  WalletGroupId,
  WalletId,
  walletGroups,
  walletsToGroups,
} from "./schema";
import { and, eq } from "drizzle-orm";

export function deleteWalletFromGroup(
  groupId: WalletGroupId,
  walletId: WalletId,
) {
  return drizzle()
    .delete(walletsToGroups)
    .where(
      and(
        eq(walletsToGroups.groupId, groupId),
        eq(walletsToGroups.walletId, walletId),
      ),
    );
}

export function deleteAllWalletGroups(walletId: WalletId) {
  return drizzle()
    .delete(walletsToGroups)
    .where(eq(walletsToGroups.walletId, walletId));
}

export function removeWalletGroup(id: WalletGroupId) {
  return drizzle().delete(walletGroups).where(eq(walletGroups.id, id));
}
export function removeAllWalletsFromGroup(groupId: WalletGroupId) {
  return drizzle()
    .delete(walletsToGroups)
    .where(eq(walletsToGroups.groupId, groupId));
}
