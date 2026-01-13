import { SafeOwnershipUpdateOperation } from "./transactions";

export const OWNERSHIP_UPDATE_TAG = "SafeOwnershipUpdateTransaction";
export type OwnershipUpdateTransaction = Readonly<{
  type: typeof OWNERSHIP_UPDATE_TAG;
  operation: SafeOwnershipUpdateOperation;
}>;

export type UserSafeRoleType = Readonly<
  "delegate" | "owner" | "neither-owner-nor-delegate"
>;
