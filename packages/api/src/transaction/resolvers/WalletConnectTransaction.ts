import { WalletConnectTransactionResolvers } from "../../graphql/generated/types.generated";
import { OwnerTransaction } from "./OwnerTransaction";

export const WalletConnectTransaction: WalletConnectTransactionResolvers = {
  ...OwnerTransaction,
};
