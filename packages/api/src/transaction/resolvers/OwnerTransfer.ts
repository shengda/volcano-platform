import type { OwnerTransferResolvers } from "./../../graphql/generated/types.generated";
import { OwnerTransaction } from "./OwnerTransaction";

export const OwnerTransfer: OwnerTransferResolvers = {
  ...OwnerTransaction,
};
