import { Accordion, Divider } from "../../../ui/index.ts";
import { cardClasses } from "../../../utils/constants.ts";
import { TransactionDetail } from "../../types.ts";
import { TransactionDetails } from "./TransactionDetails.tsx";
import { QuestionMarkCircleIcon } from "@heroicons/react/24/outline";
import { twMerge } from "tailwind-merge";

type Props = {
  transactionDetails: TransactionDetail;
};

export const TransactionAccordion = ({ transactionDetails }: Props) => {
  return (
    <div className={twMerge("flex flex-col space-y-5", cardClasses)}>
      <Accordion
        classes={{
          root: "p-0 h-full",
        }}
        label={
          <div className="flex h-full flex-1 items-center space-x-4">
            <span className="text-lg font-semibold text-body">
              {transactionDetails?.accountName}
            </span>
            <Divider variant="vertical" className="h-full" />
            <span className="text-base text-body">Remove Delegate</span>
          </div>
        }
      >
        <TransactionDetails transactionDetails={transactionDetails} />
      </Accordion>
      <div className="flex flex-col space-y-3">
        <div className="flex flex-1 items-center space-x-1">
          <span className="text-base font-medium">Nonce</span>
          <QuestionMarkCircleIcon className="size-4 text-information" />
        </div>
        <div className="flex h-14 items-center space-x-3 rounded-md border border-primary bg-disabled p-3">
          <span className="flex-1 text-sm text-muted">#3</span>
          <span className="text-sm text-muted">New Transaction</span>
        </div>
      </div>
    </div>
  );
};
