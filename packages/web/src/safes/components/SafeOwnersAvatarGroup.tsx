import { AvatarGroup } from "../../ui";
import { useSafeOwnersDetails } from "../hooks/useSafeOwnersDetails";
import { useMemo } from "react";

export const SafeOwnersAvatarGroup = ({
  safeId,
  maxAvatarsToShow = 2,
}: Readonly<{ safeId: string; maxAvatarsToShow?: number }>) => {
  const ownersData = useSafeOwnersDetails(safeId);

  const parsedOwnersData = useMemo(() => {
    if (!ownersData) return [];
    return ownersData.map((owner) => ({
      name: owner.name.split(" ")[0],
    }));
  }, [ownersData]);

  return (
    <AvatarGroup
      size="xs"
      options={parsedOwnersData}
      showNames
      maxAvatarsToShow={maxAvatarsToShow}
    />
  );
};
