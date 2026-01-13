import { AutomationExecutionTransaction } from "../automations/types";
import {
  GetTransactionQuery,
  GetTransactionsQuery,
  GetSafeIntentsQuery,
} from "../gql/generated/graphql";
import { ClockIcon, DocumentTextIcon } from "@heroicons/react/16/solid";

export type SafeTransaction = GetTransactionQuery["transaction"];
export type SafeTransactions = GetTransactionsQuery["transactions"];

export type TransactionTableEntry =
  | SafeTransactions[number]
  | AutomationExecutionTransaction;

export type SafeIntentTableEntry = GetSafeIntentsQuery["safeIntents"][number];

export const TRANSACTIONS_TABS = [
  {
    label: "Pending List",
    Icon: DocumentTextIcon,
  },
  {
    label: "History",
    Icon: ClockIcon,
  },
];
