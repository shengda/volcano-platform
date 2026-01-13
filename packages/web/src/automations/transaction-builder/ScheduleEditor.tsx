import { TimePicker, DateTimePicker } from "../../components/ui/DateTimePicker";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/Select";
import { Alert } from "../../ui";
import { HypernativeIcon } from "../../ui/assets/HypernativeIcon";
import { AlertVariants } from "../../ui/components/Alert.types";
import { getTzAwareRepr } from "../../utils/dates";
import { InputWithLabel } from "./../../components/ui/Input";
import { Label } from "./../../components/ui/Label";
import { Switch } from "./../../components/ui/Switch";
import { cn, displayDuration } from "./../../lib/utils";
import { DurationEditor } from "./DurationEditor";
import { ClockIcon } from "@heroicons/react/24/outline";
import { formatRelative } from "date-fns";
import { formatInTimeZone } from "date-fns-tz";
import { noop } from "lodash";
import { Dispatch, SetStateAction, useMemo } from "react";
import { toast } from "sonner";

export type AutomateTimeIntervalSettings = {
  type: "automation";
  maxExecutions?: number;
  startTimeInMs: number | undefined;
  endTimeInMs: number | undefined;
  intervalInMs: number;
};

export type AutomateInstantSettings = {
  type: "instant";
};

export type AutomateHypernativeSettings = {
  type: "hypernative";
};

export type ScheduleSettings =
  | AutomateTimeIntervalSettings
  | AutomateInstantSettings
  | AutomateHypernativeSettings;

const isScheduleAutomated = (schedule: ScheduleSettings) =>
  ["hypernative", "automation"].includes(schedule.type);

const MIN_EXECUTION_LIMIT = 1;

const StartDateEditor: React.FC<{
  startTimeInMs?: number;
  viewOnly?: boolean;
  alreadyExecuted?: boolean;
  onChangeSchedule: Dispatch<SetStateAction<ScheduleSettings>>;
}> = ({ startTimeInMs, viewOnly, alreadyExecuted, onChangeSchedule }) => {
  const date = startTimeInMs ? new Date(startTimeInMs) : new Date();
  const startNow =
    !startTimeInMs ||
    (viewOnly && !alreadyExecuted && startTimeInMs < new Date().getTime());

  const handleDateChange = (dateDay?: Date) => {
    const newDate = new Date(date); // creating a copy of date so we can modify day (not time) fields
    // this sets date while disregarding time of day information
    if (dateDay !== undefined) {
      newDate.setDate(dateDay.getDate());
      newDate.setMonth(dateDay.getMonth());
      newDate.setFullYear(dateDay.getFullYear());
    }
    onChangeSchedule((prev) => ({
      ...prev,
      startTimeInMs: newDate.getTime(),
    }));
  };

  const handleTimeChange = (hours?: number, minutes?: number) => {
    if (!date) return;
    const newDate = new Date(date);
    newDate.setSeconds(0, 0);
    if (hours !== undefined) newDate.setHours(hours);
    if (minutes !== undefined) newDate.setMinutes(minutes);
    onChangeSchedule((prev) => ({
      ...prev,
      startTimeInMs: newDate.getTime(),
    }));
  };

  const handleToggleScheduleForLater = (isChecked: boolean) => {
    const newTime = isChecked ? undefined : date.getTime();

    onChangeSchedule((prev) => {
      return {
        ...prev,
        startTimeInMs: newTime,
      } as AutomateTimeIntervalSettings;
    });
  };

  return (
    <div className="flex w-full max-w-full flex-col items-center justify-between gap-3">
      <div className="flex w-full items-center justify-start space-x-2">
        <Switch
          checked={startNow}
          disabled={viewOnly}
          onCheckedChange={handleToggleScheduleForLater}
          id="start-time"
        />
        <Label htmlFor="start-time">Start now</Label>
      </div>
      {!startNow && (
        <div className="mb-2 flex w-full items-center justify-start space-x-4">
          <DateTimePicker
            disabled={{
              before: new Date(),
            }}
            disableInteract={viewOnly}
            className="h-full min-w-0 shrink border-primary hover:bg-black/0"
            date={date}
            onChange={handleDateChange}
            dateOnly={true}
          />
          <TimePicker
            hours={date?.getHours()}
            minutes={date?.getMinutes()}
            onChange={handleTimeChange}
            className="border-primary"
            disabled={startNow || viewOnly}
          />
        </div>
      )}
    </div>
  );
};

const EndDateEditor: React.FC<{
  endTimeInMs: number | undefined;
  startTimeInMs: number | undefined;
  viewOnly?: boolean;
  onChangeSchedule: Dispatch<SetStateAction<ScheduleSettings>>;
}> = ({ endTimeInMs, viewOnly, startTimeInMs, onChangeSchedule }) => {
  const date = endTimeInMs ? new Date(endTimeInMs) : new Date();

  const handleDateChange = (dateDay?: Date) => {
    const newDate = new Date(date); // creating a copy of date so we can modify day (not time) fields
    // this sets date while disregarding time of day information
    if (dateDay !== undefined) {
      newDate.setDate(dateDay.getDate());
      newDate.setMonth(dateDay.getMonth());
      newDate.setFullYear(dateDay.getFullYear());
    }
    onChangeSchedule((prev) => ({
      ...prev,
      endTimeInMs: newDate.getTime(),
    }));
  };

  const handleTimeChange = (hours?: number, minutes?: number) => {
    if (!date) return;
    const newDate = new Date(date);
    newDate.setSeconds(0, 0);
    if (hours !== undefined) newDate.setHours(hours);
    if (minutes !== undefined) newDate.setMinutes(minutes);
    onChangeSchedule((prev) => ({
      ...prev,
      endTimeInMs: newDate.getTime(),
    }));
  };

  const handleToggleScheduleForLater = (isChecked: boolean) => {
    // set the new time to tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(new Date().getDate() + 1);
    const newTime = isChecked ? undefined : tomorrow.getTime();

    onChangeSchedule((prev) => {
      return {
        ...prev,
        endTimeInMs: newTime,
      } as AutomateTimeIntervalSettings;
    });
  };

  const invalidArgs =
    !!startTimeInMs && !!endTimeInMs && startTimeInMs > endTimeInMs;

  return (
    <div className="flex w-full max-w-full flex-col items-center justify-between gap-3">
      <div className="flex w-full items-center justify-start space-x-2">
        <Switch
          checked={endTimeInMs === undefined}
          disabled={viewOnly}
          onCheckedChange={handleToggleScheduleForLater}
          id="end-time"
        />
        <Label htmlFor="end-time">Run indefinitely</Label>
      </div>
      {endTimeInMs !== undefined && (
        <div className="mb-2 flex w-full items-center justify-start space-x-4">
          <DateTimePicker
            disabled={{
              before: new Date(),
            }}
            disableInteract={viewOnly}
            className="h-full min-w-0 shrink border-primary hover:bg-black/0"
            date={date}
            onChange={handleDateChange}
            dateOnly={true}
          />
          <TimePicker
            hours={date?.getHours()}
            minutes={date?.getMinutes()}
            onChange={handleTimeChange}
            className="border-primary"
            disabled={viewOnly}
          />
          {invalidArgs && (
            <span className="text-xs font-semibold text-error">
              End time must be after start time
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export const TxnInfoText: React.FC<{
  schedule: AutomateTimeIntervalSettings;
  alreadyExecuted?: boolean;
}> = ({ schedule, alreadyExecuted }) => {
  const repeatDisplayText = useMemo(() => {
    return displayDuration({ durationInMs: schedule.intervalInMs });
  }, [schedule.intervalInMs]);

  const maxExecutions = schedule.maxExecutions;
  const isUnlimited = maxExecutions === undefined;
  const isRecurring = isUnlimited || maxExecutions > 1;

  let startOrStartedPhrase;
  if (
    alreadyExecuted &&
    schedule.startTimeInMs !== undefined &&
    schedule.startTimeInMs < new Date().getTime()
  ) {
    startOrStartedPhrase = "started";
  } else {
    startOrStartedPhrase = "will start";
  }

  let endDatePhrase;
  if (schedule.endTimeInMs !== undefined) {
    const endTimeText = formatRelative(
      new Date(schedule.endTimeInMs),
      new Date(),
    );
    endDatePhrase = `${endTimeText} ${formatInTimeZone(
      new Date(schedule.endTimeInMs),
      Intl.DateTimeFormat().resolvedOptions().timeZone,
      "z",
    )}`;
  }

  return (
    <div className="text-sm">
      <span className="font-semibold">
        {isRecurring ? "Recurring" : "One-time"}
      </span>{" "}
      automation {startOrStartedPhrase}{" "}
      {!schedule.startTimeInMs ||
      (!alreadyExecuted && schedule.startTimeInMs < new Date().getTime()) ? (
        <span className="font-semibold">immediately</span>
      ) : (
        <span className="font-semibold">
          {getTzAwareRepr(schedule.startTimeInMs)}{" "}
        </span>
      )}
      {isRecurring && (
        <span>
          {" "}
          and will be executed{" "}
          <span className="font-semibold">{repeatDisplayText}</span>{" "}
          {schedule.maxExecutions !== undefined && (
            <span>
              up to{" "}
              <span className="font-semibold">{schedule.maxExecutions}</span>{" "}
              times{" "}
            </span>
          )}
        </span>
      )}
      {endDatePhrase && (
        <>
          <span>until </span>
          <span className="font-semibold">{endDatePhrase}</span>
        </>
      )}
    </div>
  );
};

const MaxExecutionsEditor: React.FC<{
  schedule: AutomateTimeIntervalSettings;
  viewOnly?: boolean;
  handleToggleUnlimited: (isChecked: boolean) => void;
  handleLimitChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}> = ({ schedule, viewOnly, handleToggleUnlimited, handleLimitChange }) => {
  return (
    <div className="flex w-full flex-col items-center justify-between gap-3">
      {/* 52 px so that one vs off doesnt change height */}
      <div className="flex w-full items-center space-x-2">
        <Switch
          checked={schedule.maxExecutions === undefined}
          onCheckedChange={handleToggleUnlimited}
          disabled={viewOnly}
          id="unlimited-toggle"
        />
        <Label htmlFor="unlimited-toggle">Unlimited executions</Label>
      </div>
      {schedule.maxExecutions !== undefined && (
        <div className="mb-2 flex w-full flex-col items-start justify-center">
          <InputWithLabel
            value={schedule.maxExecutions}
            onChange={handleLimitChange}
            disabled={viewOnly}
            onKeyDown={(e) => {
              // prevents enter from refreshing page since we don't have a form element
              e.key === "Enter" && e.preventDefault();
            }}
            className="border-primary"
            type="number"
            min={0}
            label="Execution limit"
          />
        </div>
      )}
    </div>
  );
};

export const ScheduleEditor: React.FC<{
  schedule: ScheduleSettings;
  safeIsSelected?: boolean;
  isNotOwner?: boolean;
  viewOnly?: boolean;
  onChangeSchedule: (schedule) => void;
  alreadyExecuted?: boolean;
  isTemplate?: boolean;
}> = ({
  schedule = {} as ScheduleSettings,
  isNotOwner,
  safeIsSelected,
  alreadyExecuted,
  viewOnly,
  onChangeSchedule,
  isTemplate,
}) => {
  const handleToggleUnlimited = (isChecked: boolean) => {
    onChangeSchedule((prev) => {
      return {
        ...prev,
        maxExecutions: isChecked ? undefined : MIN_EXECUTION_LIMIT,
      };
    });
  };

  const handleLimitChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newSchedule = { ...schedule };
    if (e.target.value !== undefined && newSchedule.type === "automation") {
      newSchedule.maxExecutions = Math.floor(Number(e.target.value));
    }
    onChangeSchedule(newSchedule);
  };

  const handleToggleAutomation = (nowChecked: boolean) => {
    if (isTemplate) {
      toast.warning("Instant transactions are not supported for templates.");
      return;
    }
    if (!safeIsSelected) {
      toast.warning("Please select a safe first.");
      return;
    } else if (isNotOwner && !isTemplate) {
      toast.warning("Delegates cannot create automations");
      return;
    }

    const newSchedule = nowChecked
      ? ({
          ...schedule,
          // @ts-expect-error shut up
          intervalInMs: schedule.intervalInMs ?? 60_000,
          type: "automation",
        } as AutomateTimeIntervalSettings)
      : ({
          ...schedule,
          type: "instant",
        } as AutomateInstantSettings);

    onChangeSchedule?.(newSchedule);
  };

  const handleDurationChange = (intervalInMs: number) => {
    onChangeSchedule((prev) => ({
      ...prev,
      intervalInMs,
    }));
  };

  return (
    <div className="flex w-full flex-col gap-2 rounded-xl bg-white p-5">
      <div
        className={cn(
          "flex w-full items-center justify-between",
          isNotOwner ? "" : "py-2", // the alert below is too big to have a padding
        )}
      >
        <div className="flex flex-row items-center gap-1">
          <h4
            className={cn("font-semibold text-headings", {
              "opacity-50": schedule.type === "instant",
            })}
          >
            Automate
          </h4>
          <span className="text-sm font-normal text-muted">(Optional)</span>
        </div>
        {isNotOwner ? (
          <Alert
            variant={AlertVariants.WARNING}
            onCtaClick={noop}
            onDismiss={noop}
            title="Delegates cannot create automations"
          />
        ) : (
          <Switch
            checked={isScheduleAutomated(schedule)}
            disabled={viewOnly} // super admins can't change the schedule
            onCheckedChange={handleToggleAutomation}
          />
        )}
      </div>
      {isScheduleAutomated(schedule) && (
        <Select
          value={schedule.type}
          onValueChange={(v) => {
            onChangeSchedule({
              type: v === "hypernative" ? "hypernative" : "automation",
            });
          }}
        >
          <SelectTrigger className="mb-2" disabled={viewOnly}>
            <SelectValue placeholder="Select Condition" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {["automation", "hypernative"].map((value) => (
                <SelectItem value={value} key={value}>
                  <div className="flex items-center gap-1">
                    {value === "hypernative" ? (
                      <>
                        <HypernativeIcon />
                        <p className="text-sm">Hypernative</p>
                      </>
                    ) : (
                      <>
                        <ClockIcon width={16} height={16} />
                        <p className="text-sm">Time triggered</p>
                      </>
                    )}
                  </div>
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      )}
      {schedule.type === "automation" && (
        <div className="flex flex-col gap-3 ">
          {/* <div className="flex flex-col gap-1"> */}
          <MaxExecutionsEditor
            schedule={schedule}
            viewOnly={viewOnly}
            handleToggleUnlimited={handleToggleUnlimited}
            handleLimitChange={handleLimitChange}
          />
          <EndDateEditor
            viewOnly={viewOnly}
            endTimeInMs={schedule.endTimeInMs}
            startTimeInMs={schedule.startTimeInMs}
            onChangeSchedule={onChangeSchedule}
          />
          <StartDateEditor
            viewOnly={viewOnly}
            startTimeInMs={schedule.startTimeInMs}
            onChangeSchedule={onChangeSchedule}
            alreadyExecuted={alreadyExecuted}
          />
          {/* </div> */}
          <h3 className="text-sm font-semibold text-headings">Repeat every</h3>
          <DurationEditor
            disabled={viewOnly}
            durationInMs={schedule.intervalInMs}
            onUpdateDuration={handleDurationChange}
          />
          <TxnInfoText schedule={schedule} alreadyExecuted={alreadyExecuted} />
        </div>
      )}
    </div>
  );
};
