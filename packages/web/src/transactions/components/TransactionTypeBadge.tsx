import { AutomationExecutionTransaction } from "../../automations/types";
import {
  AutomationTxType,
  GetSafeIntentQuery,
  GetSafeTransactionsDataQuery,
  GetTransactionQuery,
} from "../../gql/generated/graphql";
import { Badge } from "../../ui/components/Badge";
import { BadgeTheme } from "../../ui/components/Badge.types";
import { unreachable } from "@fountain/common/src/Assert";
import {
  ArrowPathIcon,
  ArrowRightIcon,
  ShieldCheckIcon,
  WalletIcon,
  ArrowRightCircleIcon,
} from "@heroicons/react/16/solid";
import {
  DocumentTextIcon,
  PlayIcon,
  TrashIcon,
  XMarkIcon,
  RectangleStackIcon,
} from "@heroicons/react/24/outline";

type TransactionOrTransactions =
  | GetTransactionQuery["transaction"]
  | GetSafeTransactionsDataQuery["transactions"][number]
  | GetSafeIntentQuery["safeIntent"]
  | AutomationExecutionTransaction;

const mapTxTypeTagDetails = (
  txTypename: TransactionOrTransactions["__typename"],
  automationType?: AutomationTxType | null,
): {
  theme: BadgeTheme;
  text: string;
  icon: JSX.Element;
} => {
  switch (txTypename) {
    case "OwnerTransfer":
      return {
        theme: "information",
        text: "Transfer",
        icon: <ArrowRightIcon className="h-3.5 w-3.5" />,
      };
    case "OwnerSwap":
      return {
        theme: "information",
        text: "Swap",
        icon: <ArrowPathIcon className="h-3.5 w-3.5" />,
      };
    case "OwnerSmartContractTransaction":
      return {
        theme: "information",
        text: "Smart Contract",
        icon: <DocumentTextIcon className="h-3.5 w-3.5" />,
      };
    case "OwnerBatchTransaction":
      return {
        theme: "information",
        text: "Batch",
        icon: <RectangleStackIcon className="h-3.5 w-3.5" />,
      };
    case "RejectTransaction":
      return {
        theme: "danger",
        text: "Reject",
        icon: <XMarkIcon className="h-3.5 w-3.5" />,
      };
    case "UpdatePolicyTransaction":
      return {
        theme: "neutral",
        text: "Policy",
        icon: <ShieldCheckIcon className="h-3.5 w-3.5" />,
      };
    case "SafeOwnershipUpdateTransaction":
      return {
        theme: "neutral",
        text: "Safe Account",
        icon: <WalletIcon className="h-3.5 w-3.5" />,
      };
    case "SafeIntent":
      return {
        theme: "neutral",
        text: "Intent",
        icon: <ArrowRightCircleIcon className="h-3.5 w-3.5" />,
      };
    case "DelegateTransfer":
      return {
        theme: "violet",
        text: "Delegate Transfer",
        icon: <ArrowRightIcon className="h-3.5 w-3.5" />,
      };
    case "DelegateSwap":
      return {
        theme: "violet",
        text: "Delegate Swap",
        icon: <ArrowPathIcon className="h-3.5 w-3.5" />,
      };
    case "DelegateSmartContractTransaction":
      return {
        theme: "violet",
        text: "Smart Contract",
        icon: <DocumentTextIcon className="h-3.5 w-3.5" />,
      };
    case "DelegateBatchTransaction":
      return {
        theme: "violet",
        text: "Delegate Batch",
        icon: <RectangleStackIcon className="h-3.5 w-3.5" />,
      };
    case "StartAutomationTransaction":
      if (automationType === AutomationTxType.Cancel) {
        return {
          theme: "danger",
          text: "Cancel",
          icon: <TrashIcon className="h-3.5 w-3.5" />,
        };
      }
      return {
        theme: "violet",
        text: "Automation",
        icon: <PlayIcon className="h-3.5 w-3.5" />,
      };
    case "AutomationExecution":
      return {
        theme: "violet",
        text: "Automation Execution",
        icon: <PlayIcon className="h-3.5 w-3.5" />,
      };

    case "WalletConnectTransaction":
      return {
        theme: "violet",
        text: "Wallet Connect",
        icon: <ArrowRightCircleIcon className="h-3.5 w-3.5" />,
      };

    default:
      return unreachable(txTypename);
  }
};

export const TransactionTypeBadge = ({
  txTypename,
  automationType,
  size = "sm",
}: Readonly<{
  txTypename: TransactionOrTransactions["__typename"];
  automationType?: AutomationTxType | null;
  size?: "sm" | "lg";
}>) => {
  const { theme, text, icon } = mapTxTypeTagDetails(txTypename, automationType);

  return (
    <Badge size={size} label={text} RenderIcon={() => icon} theme={theme} />
  );
};
