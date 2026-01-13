import { Alert, Button } from "../../ui";
import { noop } from "../../utils/hooks/helper.ts";
import { AlertVariants } from "./Alert.types.ts";
import { Tooltip } from "./Tooltip.tsx";
import {
  TimelineRow,
  TransactionActions,
} from "./TransactionDetailsTimeline.types.ts";
import { TransactionTimelineRow } from "./TransactionTimelineRow.tsx";
import {
  ArrowPathIcon,
  CheckIcon,
  PauseIcon,
  PencilIcon,
  PlayIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { ReactNode } from "react";
import { twMerge } from "tailwind-merge";

export type TransactionDetailsTimelineProps = {
  /** Timeline data we can create hook to create it  */
  timelineData: TimelineRow[];
  classes?: {
    /** Root container classes */
    root?: string;
  };
  /** Next actions list */
  nextActions?: {
    type: TransactionActions;
    disabled?: boolean;
    title?: string;
    tooltip?: string;
  }[];
  /** Alert data */
  alert?: {
    /** Alert title */
    title?: string;
    /** Alert message */
    message?: ReactNode;
    /** Alert variant */
    variant?: AlertVariants;
    /** Alert show/hide status */
    show?: boolean;
  };
  /** Action button click handler */
  onActionButtonClick: (action: TransactionActions) => void;
};

const ACTIONS_MAP = {
  [TransactionActions.REJECT]: {
    Icon: XMarkIcon,
    title: "Reject",
    variant: "filled",
    className:
      "bg-action-danger hover:!bg-action-danger-hover !ring-error disabled:!bg-action-danger-disabled",
  },
  [TransactionActions.CANCEL]: {
    Icon: XMarkIcon,
    title: "Cancel",
    variant: "filled",
    className: "bg-action-danger hover:!bg-action-danger-hover",
  },
  [TransactionActions.EXECUTE]: {
    Icon: CheckIcon,
    title: "Execute",
    variant: "filled",
  },
  [TransactionActions.SIGN_OFF]: {
    Icon: PencilIcon,
    title: "Sign Off",
    variant: "filled",
  },
  [TransactionActions.NEED_APPROVAL]: {
    Icon: CheckIcon,
    title: "Approve",
    variant: "filled",
  },
  [TransactionActions.PAUSE]: {
    Icon: PauseIcon,
    title: "Pause",
    variant: "outlined",
    className: "!h-11",
  },
  [TransactionActions.REPLACE]: {
    Icon: ArrowPathIcon,
    title: "Replace",
    variant: "outlined",
    className: "!h-11",
  },
  [TransactionActions.ACTIVATE]: {
    Icon: PlayIcon,
    title: "Activate",
    variant: "outlined",
    className: "!h-11",
  },
};

export const TransactionDetailsTimeline = ({
  timelineData,
  classes,
  nextActions,
  alert,
  onActionButtonClick,
}: TransactionDetailsTimelineProps) => {
  const rootClasses = twMerge(
    "flex flex-col rounded-xl bg-white p-5 space-y-4",
    classes?.root,
  );

  return (
    <div className={rootClasses}>
      <span className="text-base font-semibold text-headings">Timeline</span>
      <div
        className={twMerge(
          "flex flex-1 flex-col border-y border-secondary py-4",
          nextActions?.length === 0 && !alert?.show && "border-b-0",
        )}
      >
        {timelineData?.map((row, i) => {
          const isLast = i === timelineData?.length - 1;
          return (
            <TransactionTimelineRow
              hideTrail={isLast}
              key={row?.action}
              timelineRow={row}
            />
          );
        })}
      </div>
      <div className="flex flex-1 items-center space-x-3">
        {nextActions?.map((action) => {
          const { title, Icon, className, variant } =
            ACTIONS_MAP[action.type] ?? {};
          return (
            <Tooltip title={action.tooltip} triggerClassName="flex-1">
              <Button
                className={twMerge("w-full", className)}
                variant={variant}
                LeftIcon={<Icon className="size-5" />}
                onClick={() => onActionButtonClick(action.type)}
                disabled={action.disabled}
              >
                {action.title ?? title}
              </Button>
            </Tooltip>
          );
        })}
      </div>
      {alert?.show && (
        <Alert
          title={alert.title}
          variant={alert.variant}
          desc={alert.message}
          onCtaClick={noop}
          onDismiss={noop}
        />
      )}
    </div>
  );
};
