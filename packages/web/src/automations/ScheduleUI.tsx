import { displayDuration } from "../lib/utils";
import { Tooltip } from "../ui/components/Tooltip";
import {
  Trigger,
  TRIGGER_TYPE_BLOCK,
  TRIGGER_TYPE_TIME,
} from "@fountain/protocol-sdk/src/automations";
import { InformationCircleIcon } from "@heroicons/react/24/outline";
import React, { useMemo } from "react";

// TODO: there's a confusion around how the product is designed vs the terms used in Gelato
// we use Gelato's triggers as "Time" or "Schedule" in Fountain.
// we should at some point re-consider how we name these terms to avoid confusion
export const ScheduleUI: React.FC<{
  isSingleExec?: boolean;
  trigger: Trigger;
  maxExecutions?: number;
  deadline?: bigint;
}> = ({ isSingleExec, trigger, maxExecutions, deadline }) => {
  const ui = useMemo(() => {
    switch (trigger.type) {
      case TRIGGER_TYPE_TIME:
        return (
          <div className="flex w-full flex-col gap-1 text-sm text-body">
            <div className="flex w-full items-center justify-between">
              <p>Start Time</p>
              <p className="font-semibold">
                {new Date(+trigger.start.toString()).toLocaleString()}
              </p>
            </div>

            {deadline !== undefined && (
              <div className="flex w-full items-center justify-between">
                <p>End Time</p>
                <p className="font-semibold">
                  {new Date(deadline.toString()).toLocaleString()}
                </p>
              </div>
            )}

            <div className="flex w-full items-center justify-between">
              <p>Repeat</p>
              <p className="font-semibold capitalize">
                {isSingleExec
                  ? "No"
                  : displayDuration({
                      durationInMs: +trigger.interval.toString(),
                    })}
              </p>
            </div>

            {maxExecutions !== undefined && (
              <div className="flex w-full items-center justify-between">
                <p>Execution Limit</p>
                <p className="font-semibold capitalize">{maxExecutions}</p>
              </div>
            )}
          </div>
        );
      case TRIGGER_TYPE_BLOCK:
        return (
          <div className="flex w-full items-center justify-between text-sm text-body">
            <p>Repeat</p>
            <div className="flex items-center gap-1">
              <p className="font-semibold">Every block</p>
              <Tooltip
                title="Why is this running every block?"
                description="The automation will be checked every block, but only executed if conditions in triggers are met."
                className="max-w-md"
              >
                <InformationCircleIcon className="h-5 w-5" />
              </Tooltip>
            </div>
          </div>
        );
      default:
        return null;
    }
  }, [isSingleExec, trigger, maxExecutions, deadline]);

  return ui;
};
