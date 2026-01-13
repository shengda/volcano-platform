import { useOrganizationWallets } from "../address-book/hooks/useOrganizationWallets";
import { useOrganizationSafesCompact } from "../safes/hooks/useOrganizationSafesCompact";
import { CopyButton } from "../ui/components/CopyButton";
import { truncate } from "../utils";
import { useMemo } from "react";

type Props = {
  address: string;
};

export const InlineAddress: React.FC<Props> = ({ address }) => {
  const { wallets } = useOrganizationWallets();
  const { safes } = useOrganizationSafesCompact();

  const displayName = useMemo(() => {
    const contact = wallets.find(
      (w) => w.address.toLowerCase() === address.toLowerCase(),
    );
    if (contact) return contact.name;

    const safe = safes.find(
      (s) => s.safeAddress.toLowerCase() === address.toLowerCase(),
    );
    if (safe) return safe.name;

    return undefined;
  }, [address, safes, wallets]);

  return (
    <div className="flex items-center gap-1">
      <p className="font-semibold">{displayName ?? truncate(address)}</p>
      <CopyButton content={address} notifyText={truncate(address, 8)} />
    </div>
  );
};
