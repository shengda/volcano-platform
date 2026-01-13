import type { OwnerSwapResolvers } from "./../../graphql/generated/types.generated";
import { OwnerTransaction } from "./OwnerTransaction";

export const OwnerSwap: OwnerSwapResolvers = {
  ...OwnerTransaction,
};
