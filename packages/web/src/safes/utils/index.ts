import { UserSafeRole } from "../components/SafesTable";
import { OrganizationSafeWithDelegates } from "../hooks/useOrganizationSafesWithDelegates";

export const sortSafes = (
  safes: (OrganizationSafeWithDelegates & { role?: UserSafeRole })[],
  starredIds: string[],
) => {
  // safes array is readonly, we need to make a copy to sort it
  return [...safes].sort((safe1, safe2) => {
    const safe1InStarred = starredIds.indexOf(safe1.safeId) !== -1;
    const safe2InStarred = starredIds.indexOf(safe2.safeId) !== -1;

    if (safe1InStarred && !safe2InStarred) {
      return -1;
    } else if (!safe1InStarred && safe2InStarred) {
      return 1;
    } else {
      return 0;
    }
  });
};
