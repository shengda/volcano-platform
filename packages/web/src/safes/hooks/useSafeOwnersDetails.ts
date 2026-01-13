import { useOrganizationWallets } from "../../address-book/hooks/useOrganizationWallets";
import { CompactSafeFieldsFragment } from "../../gql/generated/graphql";
import { useSafeCompact } from "./useSafeCompact";
import { useMemo } from "react";

export type SafeOwnerDetails = {
  name: string;
  id: string;
  address: string;
  walletId: string;
}[];

export const useSafeOwnersDetails = (safeId: string): SafeOwnerDetails => {
  const { safe } = useSafeCompact({
    safeId,
  });
  return useSafeOwnersDetailsWithSafe(safe);
};

export const useSafeOwnersDetailsWithSafe = (
  safe: CompactSafeFieldsFragment | undefined,
) => {
  const { wallets: orgWallets } = useOrganizationWallets();

  const owners = useMemo(() => safe?.ownerAddresses ?? [], [safe]);
  const data = useMemo(() => {
    return owners.map((add) => {
      const ownerWallet = orgWallets?.find((a) => a.address === add);

      if (ownerWallet?.__typename !== "InternalWallet")
        return {
          name: "??? ???",
          id: "",
          address: add,
          walletId: ownerWallet?.walletId ?? "",
        };

      return {
        name: `${ownerWallet.contact.firstName} ${ownerWallet.contact.lastName}`,
        id: ownerWallet.contact.contactId,
        address: add,
        walletId: ownerWallet.walletId,
      };
    });
  }, [owners, orgWallets]);

  return data;
};
