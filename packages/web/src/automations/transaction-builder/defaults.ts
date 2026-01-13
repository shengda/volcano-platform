import { generateRandomString } from "../../lib/utils";
import {
  TransactionBuilderTransferTask,
  TransactionBuilderTaskType,
} from "./tasks-editor/tasks.types";

export const DEFAULT_AUTOMATION_SCHEDULE = {
  type: "automation",
  startTimeInMs: undefined,
  endTimeInMs: undefined,
  intervalInMs: 60_000,
} as const;

export const EMPTY_TRANSFER_TASK: TransactionBuilderTransferTask = {
  id: generateRandomString(),
  type: TransactionBuilderTaskType.Transfer,
  data: undefined,
};
