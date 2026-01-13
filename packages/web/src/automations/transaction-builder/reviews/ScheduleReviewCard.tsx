import { displayDuration } from "../../../lib/utils";
import { AutomateTimeIntervalSettings } from "../ScheduleEditor";
import React, { useMemo } from "react";

type Props = {
  schedule: AutomateTimeIntervalSettings;
};

export const ScheduleReviewCard: React.FC<Props> = ({ schedule }) => {
  const startTimeText = useMemo(() => {
    const date = new Date(schedule.startTimeInMs ?? 0);
    const now = new Date();
    if (date < now) return "Immediately";
    if (!schedule.startTimeInMs) return "Immediately";
    return `${date.toLocaleString()}`;
  }, [schedule.startTimeInMs]);

  const repeatDisplayText = useMemo(() => {
    if (!schedule.intervalInMs) return null;
    return displayDuration({ durationInMs: schedule.intervalInMs });
  }, [schedule.intervalInMs]);

  return (
    <div className="flex w-full items-center justify-between gap-1 rounded-xl border border-primary px-4 py-3 text-sm text-body">
      <p className="font-medium text-headings">Time</p>
      <div className="flex items-center justify-end gap-2">
        <div className="flex items-center gap-2">
          <p className="text-xs">
            {schedule.intervalInMs ? "Starts " : ""}
            <span className="font-semibold">{startTimeText}</span>
            {repeatDisplayText === null ? null : (
              <>
                , triggered{" "}
                <span className="font-semibold">{repeatDisplayText}</span>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
};
