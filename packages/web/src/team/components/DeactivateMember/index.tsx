import { AlertVariants } from "../../../ui/components/Alert.types.ts";
import { Alert, Avatar } from "../../../ui/index.ts";
import { cardClasses } from "../../../utils/constants.ts";
import { noop } from "../../../utils/hooks/helper.ts";
import { TransactionDetail } from "../../types.ts";
import { TransactionAccordion } from "./TransactionAccordion.tsx";
import { twMerge } from "tailwind-merge";

export const DeactivateMember = () => {
  return (
    <div className="mx-auto flex w-1/2 flex-col space-y-5">
      <div
        className={twMerge("flex flex-col items-center space-y-4", cardClasses)}
      >
        <Avatar type="asset" size="2xl" />
        <div className="flex w-1/2 flex-col items-center space-y-2">
          <span className="text-center text-lg font-medium text-body">
            Deactivate Emily Chung
          </span>
          <span className="text-center text-sm text-body">
            This action will deactivate the member, removing from all accounts.
            A new transaction will be created for each account using the last
            nonce automatically.
          </span>
        </div>
      </div>
      <Alert
        variant={AlertVariants.INFO}
        title="In order to successfully deactivate the member, all transactions listed below must be successfully executed."
        onCtaClick={noop}
        onDismiss={noop}
      />
      <TransactionAccordion transactionDetails={{} as TransactionDetail} />
    </div>
  );
};
