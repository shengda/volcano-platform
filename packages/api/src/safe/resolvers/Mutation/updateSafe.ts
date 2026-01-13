import { getSafeById } from "../Query/safe";
import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import {
  updateSafeNickname,
  updateSafeStatus,
} from "@fountain/drizzle/src/safe/database/updateSafe";

export const updateSafe: NonNullable<MutationResolvers["updateSafe"]> = async (
  _parent,
  { input },
  { authInfo },
) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  const dbSafe = await getSafeById(input.safeId);
  assertOrganizationAccess(authInfo.user, dbSafe.organizationId);

  let edited = false;
  if (input.name) {
    await updateSafeNickname(input.name, input.safeId);
    edited = true;
  }
  if (input.state) {
    await updateSafeStatus(input.state, input.safeId);
    edited = true;
  }

  if (!edited) throw new Error("No changes made");

  return input.safeId;
};
