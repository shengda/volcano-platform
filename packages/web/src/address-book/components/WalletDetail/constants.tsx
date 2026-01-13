import { ActionType, GeneralizeMapType, TransactionType } from "../../types.ts";
import {
  PlayIcon,
  PlusIcon,
  ShieldCheckIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

export const transactionTypeMap: GeneralizeMapType = {
  [TransactionType.AUTOMATION]: {
    label: "Automation",
    Icon: PlayIcon,
    theme: "violet",
  },
  [TransactionType.POLICY]: {
    label: "Policy",
    Icon: ShieldCheckIcon,
    theme: "neutral",
  },
};

export const actionsMap: GeneralizeMapType = {
  [ActionType.CREATE]: {
    label: "Create",
    Icon: PlusIcon,
  },
  [ActionType.CANCEL]: {
    label: "Cancel",
    Icon: XMarkIcon,
  },
};
